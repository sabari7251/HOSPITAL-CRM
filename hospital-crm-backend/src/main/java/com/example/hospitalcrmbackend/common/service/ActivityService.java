package com.example.hospitalcrmbackend.common.service;

import com.example.hospitalcrmbackend.admin.entity.CrmUser;
import com.example.hospitalcrmbackend.admin.repository.CrmUserRepository;
import com.example.hospitalcrmbackend.common.dto.ActivityResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ActivityService {

    private final JdbcTemplate jdbc;
    private final CrmUserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ActivityResponse> listActivities(UUID organizationId, UUID userIdFilter, String typeFilter, int limit) {
        String memberName = null;
        if (userIdFilter != null) {
            memberName = userRepository.findByIdAndOrganizationId(userIdFilter, organizationId)
                    .map(CrmUser::getFullName)
                    .orElse(null);
        }

        String normalizedType = StringUtils.hasText(typeFilter) ? typeFilter.trim().toUpperCase(Locale.ROOT) : "ALL";
        List<ActivityResponse> results = new ArrayList<>();

        // 1. Notes / Calls / Emails / WhatsApp
        if ("ALL".equals(normalizedType) || List.of("CALL", "EMAIL", "WHATSAPP", "INTERNAL", "NOTE").contains(normalizedType)) {
            StringBuilder sql = new StringBuilder(
                    "SELECT n.id, n.channel, n.body, n.entity_type, n.entity_id, n.author_name, n.created_at, " +
                            "CASE WHEN n.entity_type = 'LEAD' THEN TRIM(CONCAT(COALESCE(l.first_name, ''), ' ', COALESCE(l.last_name, ''))) " +
                            "     WHEN n.entity_type = 'CONTACT' THEN TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) " +
                            "     ELSE NULL END AS entity_name " +
                            "FROM crm_notes n " +
                            "LEFT JOIN leads l ON n.entity_type = 'LEAD' AND n.entity_id = l.id " +
                            "LEFT JOIN contacts c ON n.entity_type = 'CONTACT' AND n.entity_id = c.id " +
                            "WHERE n.organization_id = ?"
            );
            List<Object> args = new ArrayList<>();
            args.add(organizationId);
            if ("NOTE".equals(normalizedType)) {
                sql.append(" AND UPPER(n.channel) = 'INTERNAL'");
            } else if (!"ALL".equals(normalizedType)) {
                sql.append(" AND UPPER(n.channel) = ?");
                args.add(normalizedType);
            }
            if (userIdFilter != null) {
                if (StringUtils.hasText(memberName)) {
                    sql.append(" AND (l.assigned_to_user_id = ? OR LOWER(n.author_name) = LOWER(?))");
                    args.add(userIdFilter);
                    args.add(memberName);
                } else {
                    sql.append(" AND l.assigned_to_user_id = ?");
                    args.add(userIdFilter);
                }
            }
            sql.append(" ORDER BY n.created_at DESC LIMIT ?");
            args.add(limit);

            jdbc.query(sql.toString(), rs -> {
                String channel = rs.getString("channel");
                String type = "INTERNAL".equalsIgnoreCase(channel) ? "NOTE" : channel.toUpperCase(Locale.ROOT);
                Timestamp ts = rs.getTimestamp("created_at");
                results.add(new ActivityResponse(
                        rs.getObject("id", UUID.class),
                        type,
                        channel,
                        type + " Logged",
                        rs.getString("body"),
                        rs.getString("entity_type"),
                        rs.getObject("entity_id", UUID.class),
                        rs.getString("entity_name"),
                        rs.getString("author_name"),
                        ts != null ? ts.toInstant() : Instant.now()
                ));
            }, args.toArray());
        }

        // 2. Lead Stage Transitions
        if ("ALL".equals(normalizedType) || "STAGE_CHANGE".equals(normalizedType)) {
            StringBuilder sql = new StringBuilder(
                    "SELECT h.id, h.lead_id, h.from_status, h.to_status, h.reason, h.changed_by, h.created_at, " +
                            "TRIM(CONCAT(COALESCE(l.first_name, ''), ' ', COALESCE(l.last_name, ''))) AS entity_name " +
                            "FROM lead_stage_history h " +
                            "JOIN leads l ON h.lead_id = l.id " +
                            "WHERE h.organization_id = ?"
            );
            List<Object> args = new ArrayList<>();
            args.add(organizationId);
            if (userIdFilter != null) {
                if (StringUtils.hasText(memberName)) {
                    sql.append(" AND (l.assigned_to_user_id = ? OR LOWER(h.changed_by) = LOWER(?))");
                    args.add(userIdFilter);
                    args.add(memberName);
                } else {
                    sql.append(" AND l.assigned_to_user_id = ?");
                    args.add(userIdFilter);
                }
            }
            sql.append(" ORDER BY h.created_at DESC LIMIT ?");
            args.add(limit);

            jdbc.query(sql.toString(), rs -> {
                Timestamp ts = rs.getTimestamp("created_at");
                results.add(new ActivityResponse(
                        rs.getObject("id", UUID.class),
                        "STAGE_CHANGE",
                        "SYSTEM",
                        "Stage: " + rs.getString("from_status") + " → " + rs.getString("to_status"),
                        rs.getString("reason"),
                        "LEAD",
                        rs.getObject("lead_id", UUID.class),
                        rs.getString("entity_name"),
                        rs.getString("changed_by"),
                        ts != null ? ts.toInstant() : Instant.now()
                ));
            }, args.toArray());
        }

        // 3. Completed Follow-Up Tasks
        if ("ALL".equals(normalizedType) || "TASK_DONE".equals(normalizedType)
                || List.of("CALL", "EMAIL", "WHATSAPP").contains(normalizedType)) {
            StringBuilder sql = new StringBuilder(
                    "SELECT t.id, t.title, t.channel, t.entity_type, t.entity_id, u.full_name AS actor_name, t.updated_at, " +
                            "CASE WHEN t.entity_type = 'LEAD' THEN TRIM(CONCAT(COALESCE(l.first_name, ''), ' ', COALESCE(l.last_name, ''))) " +
                            "     WHEN t.entity_type = 'CONTACT' THEN TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) " +
                            "     ELSE NULL END AS entity_name " +
                            "FROM crm_follow_up_tasks t " +
                            "LEFT JOIN crm_users u ON t.assigned_to_user_id = u.id " +
                            "LEFT JOIN leads l ON t.entity_type = 'LEAD' AND t.entity_id = l.id " +
                            "LEFT JOIN contacts c ON t.entity_type = 'CONTACT' AND t.entity_id = c.id " +
                            "WHERE t.organization_id = ? AND t.status = 'DONE'"
            );
            List<Object> args = new ArrayList<>();
            args.add(organizationId);
            if (List.of("CALL", "EMAIL", "WHATSAPP").contains(normalizedType)) {
                sql.append(" AND UPPER(t.channel) = ?");
                args.add(normalizedType);
            }
            if (userIdFilter != null) {
                sql.append(" AND t.assigned_to_user_id = ?");
                args.add(userIdFilter);
            }
            sql.append(" ORDER BY t.updated_at DESC LIMIT ?");
            args.add(limit);

            jdbc.query(sql.toString(), rs -> {
                Timestamp ts = rs.getTimestamp("updated_at");
                results.add(new ActivityResponse(
                        rs.getObject("id", UUID.class),
                        "TASK_DONE",
                        rs.getString("channel"),
                        "Completed: " + rs.getString("title"),
                        null,
                        rs.getString("entity_type"),
                        rs.getObject("entity_id", UUID.class),
                        rs.getString("entity_name"),
                        rs.getString("actor_name"),
                        ts != null ? ts.toInstant() : Instant.now()
                ));
            }, args.toArray());
        }

        results.sort(Comparator.comparing(ActivityResponse::createdAt).reversed());
        return results.size() > limit ? results.subList(0, limit) : results;
    }
}
