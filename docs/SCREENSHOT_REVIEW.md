# Screenshot review

Playwright captured these images from the local Next.js production build using the dedicated mock session. Desktop captures use a 1440 × 900 browser viewport. Compose and the 390 × 844 mobile viewport are captured as full pages. The in-game preview is cropped to the rendered portrait component.

| View                     | Capture                                                        |
| ------------------------ | -------------------------------------------------------------- |
| Sign in                  | [01_Login.png](screenshots/01_Login.png)                       |
| MFA                      | [02_MFA.png](screenshots/02_MFA.png)                           |
| Command Overview         | [03_Overview.png](screenshots/03_Overview.png)                 |
| Player lookup            | [04_Players.png](screenshots/04_Players.png)                   |
| Player detail            | [05_PlayerDetail.png](screenshots/05_PlayerDetail.png)         |
| Compose Mail             | [06_ComposeMail.png](screenshots/06_ComposeMail.png)           |
| In-game portrait         | [07_MailPreview.png](screenshots/07_MailPreview.png)           |
| Publication confirmation | [08_MailConfirmation.png](screenshots/08_MailConfirmation.png) |
| Sent Mail                | [09_SentMail.png](screenshots/09_SentMail.png)                 |
| Mail Templates           | [10_MailTemplates.png](screenshots/10_MailTemplates.png)       |
| Reward Transactions      | [11_Transactions.png](screenshots/11_Transactions.png)         |
| Reconciliation           | [12_Reconciliation.png](screenshots/12_Reconciliation.png)     |
| Live Operations          | [13_LiveOps.png](screenshots/13_LiveOps.png)                   |
| Events                   | [14_Events.png](screenshots/14_Events.png)                     |
| Customer Support         | [15_CustomerSupport.png](screenshots/15_CustomerSupport.png)   |
| Admin Users              | [16_AdminUsers.png](screenshots/16_AdminUsers.png)             |
| Audit Logs               | [17_AuditLogs.png](screenshots/17_AuditLogs.png)               |
| System Health            | [18_SystemHealth.png](screenshots/18_SystemHealth.png)         |
| Mobile Compose           | [19_Mobile.png](screenshots/19_Mobile.png)                     |

Reviewed layout, content density, table columns, button visibility, dialog fit, and mobile spacing. Management tables remain horizontally scrollable within their container at narrow widths. The original UFO mark and in-game artwork are preview assets.

To recapture on Windows, install the Playwright browser and build first.

```powershell
$env:PLAYWRIGHT_PRODUCTION = "1"
$env:CAPTURE_SCREENSHOTS = "1"
npm run test:e2e
```
