# Google Ads Integration – Backend API Documentation

This document describes the backend Google Ads integration implemented in `hospital-crm-backend` using **Spring Boot 4.2.0** and the official **Google Ads API Java Client Library (`google-ads` 48.2.0, API `v26`)**.

---

## 1. Environment Variables & Configuration

Configure the following environment variables before starting the backend:

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GOOGLE_ADS_DEVELOPER_TOKEN` | Yes | — | Google Ads API Developer Token from your Google Ads Manager (MCC) account |
| `GOOGLE_ADS_CLIENT_ID` | Yes | — | Google Cloud OAuth 2.0 Client ID (Web application) |
| `GOOGLE_ADS_CLIENT_SECRET` | Yes | — | Google Cloud OAuth 2.0 Client Secret |
| `GOOGLE_ADS_REDIRECT_URI` | Yes | `http://localhost:8080/api/v1/marketing/oauth/google/callback` | Registered OAuth 2.0 callback URL |
| `GOOGLE_ADS_TOKEN_ENCRYPTION_KEY` | Yes | — | Base64-encoded 32-byte key (or passphrase) used for AES-256-GCM token encryption at rest |
| `GOOGLE_ADS_LOGIN_CUSTOMER_ID` | Optional | — | 10-digit Manager (MCC) Customer ID (without hyphens) if accessing client accounts via MCC |
| `GOOGLE_ADS_API_VERSION` | Optional | `v26` | Google Ads API version |
| `DB_URL` | Optional | `jdbc:postgresql://localhost:5432/mydatabase` | PostgreSQL JDBC URL |
| `DB_USERNAME` | Optional | `myuser` | PostgreSQL username |
| `DB_PASSWORD` | Optional | `secret` | PostgreSQL password |

Generate a 32-byte Base64 encryption key:
```bash
openssl rand -base64 32
```

---

## 2. Manual Google Cloud & Google Ads Setup

1. **Google Cloud Project**:
   - Create or select a project in Google Cloud Console.
   - Enable the **Google Ads API**.
   - Configure the **OAuth consent screen** (External or Internal) and add the scope `https://www.googleapis.com/auth/adwords`.
   - Create **OAuth 2.0 Client ID** credentials (type: *Web application*) and add your `GOOGLE_ADS_REDIRECT_URI` to *Authorized redirect URIs*.
2. **Google Ads Manager (MCC) & Test Accounts**:
   - Apply for a **Developer Token** in your production Google Ads Manager account (*Tools & Settings → Setup → API Center*).
   - For development and testing (even with *Test Account* access level), create a **Test Manager Account** and one or more **Test Client Accounts** under it.
   - Add your OAuth test users in Google Cloud OAuth consent screen if the app is in *Testing* publishing status.

---

## 3. Authentication & Organization Authorization

- All `/api/v1/marketing/**` endpoints (except `/api/v1/marketing/oauth/google/callback`) require an authenticated organization context.
- Requests must include `X-Organization-Id: <UUID>` (or an upstream `OrganizationPrincipal` in Spring SecurityContext). Optional headers: `X-User-Id`, `X-User-Role`.
- Missing authentication returns `401 Unauthorized`.
- Accessing resources owned by another organization returns `404 Not Found` or `403 Forbidden`.
- OAuth access/refresh tokens are encrypted at rest using **AES-256-GCM** and are **never** returned in any API response.

---

## 4. REST Endpoints

### 4.1 OAuth 2.0 (`/api/v1/marketing/oauth/google`)

#### Initiate Authorization
- `POST /api/v1/marketing/oauth/google/authorize?redirectAfter=/marketing/google`
- **Response (`200 OK`)**:
```json
{
  "provider": "GOOGLE",
  "authorizationUrl": "https://accounts.google.com/o/oauth2/v2/auth?...",
  "state": "random-url-safe-state-token",
  "expiresAt": "2026-11-30T12:15:00Z"
}
```

#### OAuth Callback
- `GET /api/v1/marketing/oauth/google/callback?code=...&state=...`
- Exchanges `code` for access and refresh tokens, encrypts and stores them for the organization tied to `state`.
- **Response (`200 OK`)**:
```json
{
  "integrationId": "11111111-1111-1111-1111-111111111111",
  "organizationId": "22222222-2222-2222-2222-222222222222",
  "provider": "GOOGLE",
  "status": "CONNECTED",
  "connectedAt": "2026-11-30T12:01:00Z",
  "scopes": "https://www.googleapis.com/auth/adwords",
  "redirectAfter": "/marketing/google"
}
```

#### Connection Status / Refresh / Disconnect
- `GET /api/v1/marketing/oauth/google/status` → returns connection metadata (`connected`, `status`, `tokenExpiresAt`, `scopes`).
- `POST /api/v1/marketing/oauth/google/refresh` → forces an access token refresh.
- `DELETE /api/v1/marketing/oauth/google/disconnect` → revokes the token with Google and clears stored credentials.

---

### 4.2 Google Ads Account Management (`/api/v1/marketing/google/accounts`)

- `GET /api/v1/marketing/google/accounts/accessible` → Lists all accessible Google Ads customer accounts (including `testAccount` and `managerAccount` flags).
- `GET /api/v1/marketing/google/accounts/{customerId}` → Retrieves details for a specific customer ID.
- `POST /api/v1/marketing/google/accounts/select` → Associates a customer account with the CRM organization.
  - **Request**:
  ```json
  { "customerId": "123-456-7890" }
  ```
- `GET /api/v1/marketing/google/accounts/current` → Retrieves the organization's currently selected account.
- `POST /api/v1/marketing/google/accounts/current/sync` → Syncs account metadata and status from Google Ads.

---

### 4.3 Campaign Budgets (`/api/v1/marketing/google/budgets`)

- `POST /api/v1/marketing/google/budgets`
  - **Validation**: `name` non-blank (<= 255), `dailyAmount >= 0.01`, `deliveryMethod` in `STANDARD | ACCELERATED`.
  - **Request**:
  ```json
  {
    "name": "Cardiology Daily Budget",
    "dailyAmount": 50.00,
    "deliveryMethod": "STANDARD",
    "explicitlyShared": false
  }
  ```
  - **Response (`201 Created`)**:
  ```json
  {
    "id": "33333333-3333-3333-3333-333333333333",
    "organizationId": "22222222-2222-2222-2222-222222222222",
    "googleAdsAccountId": "44444444-4444-4444-4444-444444444444",
    "googleBudgetId": "123456789",
    "resourceName": "customers/1234567890/campaignBudgets/123456789",
    "name": "Cardiology Daily Budget",
    "amountMicros": 50000000,
    "dailyAmount": 50.00,
    "deliveryMethod": "STANDARD",
    "explicitlyShared": false,
    "status": "ENABLED",
    "createdAt": "2026-11-30T12:05:00Z"
  }
  ```
- `GET /api/v1/marketing/google/budgets/{budgetId}` → Retrieve budget details.
- `GET /api/v1/marketing/google/budgets` → List budgets for the selected account.

---

### 4.4 Campaigns (`/api/v1/marketing/campaigns`)

Newly created campaigns are **PAUSED by default**.

- `POST /api/v1/marketing/campaigns`
  - **Validation**: `advertisingChannelType` (`SEARCH | DISPLAY | SHOPPING | VIDEO | PERFORMANCE_MAX`), `biddingStrategyType` (`MANUAL_CPC | MAXIMIZE_CONVERSIONS | TARGET_CPA | TARGET_ROAS`), `endDate >= startDate`. `TARGET_CPA` requires `targetCpaMicros`; `TARGET_ROAS` requires `targetRoas`.
  - **Request**:
  ```json
  {
    "name": "Heart Care Search Campaign",
    "advertisingChannelType": "SEARCH",
    "budgetId": "33333333-3333-3333-3333-333333333333",
    "biddingStrategyType": "MANUAL_CPC",
    "startDate": "2026-12-01",
    "endDate": "2026-12-31"
  }
  ```
- `GET /api/v1/marketing/campaigns?status=PAUSED&channelType=SEARCH&search=heart&page=0&size=20` → Paginated & filtered list.
- `GET /api/v1/marketing/campaigns/{campaignId}` → Retrieve campaign.
- `PATCH /api/v1/marketing/campaigns/{campaignId}` → Update name, budgetId, startDate, endDate.
- `POST /api/v1/marketing/campaigns/{campaignId}/enable` → Enable campaign.
- `POST /api/v1/marketing/campaigns/{campaignId}/pause` → Pause campaign.
- `DELETE /api/v1/marketing/campaigns/{campaignId}` → Remove campaign.

---

### 4.5 Ad Groups (`/api/v1/marketing/google/ad-groups`)

- `POST /api/v1/marketing/google/ad-groups`
  - **Request**:
  ```json
  {
    "campaignId": "55555555-5555-5555-5555-555555555555",
    "name": "Cardiology Consultation",
    "adGroupType": "SEARCH_STANDARD",
    "cpcBidMicros": 1500000,
    "status": "ENABLED"
  }
  ```
- `GET /api/v1/marketing/google/ad-groups?campaignId=...` → List ad groups.
- `GET /api/v1/marketing/google/ad-groups/{adGroupId}` → Retrieve ad group.
- `PATCH /api/v1/marketing/google/ad-groups/{adGroupId}` → Update name, `cpcBidMicros`, or `status`.
- `PATCH /api/v1/marketing/google/ad-groups/{adGroupId}/status` → Update status (`ENABLED | PAUSED | REMOVED`).

---

### 4.6 Targeting & Keywords (`/api/v1/marketing/google/targeting`)

- `POST /api/v1/marketing/google/targeting/campaigns/{campaignId}/locations`
  - **Request**:
  ```json
  {
    "locations": [
      { "geoTargetConstantId": 2840, "locationName": "United States", "negative": false }
    ]
  }
  ```
- `GET /api/v1/marketing/google/targeting/campaigns/{campaignId}/locations` → List location criteria.
- `DELETE /api/v1/marketing/google/targeting/campaigns/{campaignId}/locations/{criterionId}` → Remove location criterion.
- `POST /api/v1/marketing/google/targeting/ad-groups/{adGroupId}/keywords`
  - **Validation**: `text` non-blank (<= 80 chars, <= 10 words), `matchType` in `BROAD | PHRASE | EXACT`.
  - **Request**:
  ```json
  {
    "keywords": [
      { "text": "heart specialist near me", "matchType": "EXACT", "cpcBidMicros": 2000000, "negative": false }
    ]
  }
  ```
- `GET /api/v1/marketing/google/targeting/ad-groups/{adGroupId}/keywords` → List keywords.
- `DELETE /api/v1/marketing/google/targeting/ad-groups/{adGroupId}/keywords/{keywordId}` → Remove keyword.

---

### 4.7 Responsive Search Advertisements (`/api/v1/marketing/google/ads`)

- `POST /api/v1/marketing/google/ads/ad-groups/{adGroupId}/responsive-search`
  - **Validation**: 3–15 distinct headlines (<= 30 chars each), 2–4 distinct descriptions (<= 90 chars each), >= 1 valid `http://` or `https://` `finalUrls`, optional `path1`/`path2` (<= 15 chars each).
  - **Request**:
  ```json
  {
    "headlines": ["Expert Cardiology Care", "Book Heart Specialist", "24/7 Cardiac Clinic"],
    "descriptions": [
      "Comprehensive heart diagnostics and same-week appointments.",
      "Trusted specialists near you."
    ],
    "finalUrls": ["https://hospitalcrm.example.com/cardiology"],
    "path1": "cardiology",
    "path2": "book-now",
    "status": "PAUSED"
  }
  ```
- `GET /api/v1/marketing/google/ads/{adId}?syncApproval=true` → Retrieve ad details and optionally sync `approvalStatus` from Google Ads.
- `GET /api/v1/marketing/google/ads/ad-groups/{adGroupId}` → List ads in an ad group.

---

## 5. Error Response Format

All errors return a structured `ErrorResponse`:
```json
{
  "timestamp": "2026-11-30T12:10:00Z",
  "status": 429,
  "errorCode": "GOOGLE_ADS_RATE_LIMIT",
  "message": "Google Ads API rate limit or quota exceeded. Please retry later.",
  "requestId": "abc123requestId",
  "fieldErrors": {},
  "details": []
}
```

Common error codes:
- `400 VALIDATION_ERROR` / `INVALID_ARGUMENT`
- `401 UNAUTHORIZED` / `GOOGLE_OAUTH_REVOKED` / `GOOGLE_ADS_AUTHENTICATION_ERROR`
- `403 FORBIDDEN` / `GOOGLE_ADS_PERMISSION_DENIED` / `GOOGLE_ADS_AUTHORIZATION_ERROR`
- `404 RESOURCE_NOT_FOUND`
- `412 GOOGLE_ADS_NOT_CONNECTED` / `GOOGLE_ADS_ACCOUNT_NOT_SELECTED`
- `429 GOOGLE_ADS_RATE_LIMIT`
