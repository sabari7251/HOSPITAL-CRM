# Google Ads lead forms

Configure `GOOGLE_LEAD_WEBHOOK_BASE_URL` to the public HTTPS origin of this backend before creating forms. The public route is `/api/webhooks/google-ads/leads`; keep it reachable by Google Ads. Meta webhooks remain on their separate route.

## Create and inspect a form

Use the authenticated campaign API:

```http
POST /api/v1/marketing/campaigns/{campaignId}/google-lead-form
```

Supply `businessName`, `headline`, `description`, `callToAction`, `callToActionDescription`, `privacyPolicyUrl`, `fields`, `customQuestions`, and a random `googleKey` of at least 16 characters. `fields` uses Google Ads lead field enum names; `PHONE_NUMBER` is required because the CRM Lead requires a mobile number. The API creates the Google lead form asset, links it to the campaign, configures webhook delivery, and returns its Google asset ID and callback URL. Store the Google key in your secret manager: the service stores only its SHA-256 hash.

Read form state and delivery health with:

```http
GET /api/v1/marketing/campaigns/{campaignId}/google-lead-form
```

`webhookHealth` is `WAITING` until an event arrives, `HEALTHY` after delivery, and `ERROR` if an event reaches the retry limit. The API schema version sent to Google is 1 (webhook payload `api_version` `1.0`).

## Delivery and retries

The public Google webhook validates `form_id`, the configured `google_key`, and a supplied `api_version`, then stores the raw JSON in `google_lead_webhook_events` and returns HTTP 200. Duplicate Google `lead_id` values are idempotent. Google test events are stored with status `TEST` and do not create CRM leads. A scheduled worker maps name, email, phone, Google campaign/ad group/creative IDs, and click ID into the existing Lead model. Other submitted fields are retained in the lead enquiry summary. Failed events retry up to ten times; inspect `processing_status`, `processing_attempts`, and `last_error` in the inbox table when diagnosing delivery.

To validate delivery, use the saved form's **Send test data** control in Google Ads. Confirm the HTTP 200 response and the stored `TEST` event. Google Ads test accounts cannot produce real submitted leads; use Google's webhook testing flow or a supported non-test account for an actual lead submission.
