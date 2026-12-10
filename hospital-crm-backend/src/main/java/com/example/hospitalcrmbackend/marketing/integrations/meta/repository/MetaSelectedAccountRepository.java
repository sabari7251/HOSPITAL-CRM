package com.example.hospitalcrmbackend.marketing.integrations.meta.repository;
import com.example.hospitalcrmbackend.marketing.integrations.meta.entity.MetaSelectedAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;
public interface MetaSelectedAccountRepository extends JpaRepository<MetaSelectedAccount, UUID> {
    Optional<MetaSelectedAccount> findByOrganizationId(UUID organizationId);
    void deleteByOrganizationId(UUID organizationId);
}
