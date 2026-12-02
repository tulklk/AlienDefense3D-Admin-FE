# Environment variables

| Variable             | Scope  | Behavior                                                                                                                                   |
| -------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `ADMIN_DATA_MODE`    | Server | `mock` enables local fixtures. An unset value selects live access disabled outside the local dev script. Vercel always uses the live path. |
| `APP_ORIGIN`         | Server | Exact request Origin for mutations. The default example is `http://127.0.0.1:3000`. Configure HTTPS on an authorized deployment.           |
| `ADMIN_API_BASE_URL` | Server | Trusted origin for the future verified Render API. Live requests stay blocked with an empty operation registry.                            |
| `BFF_SHARED_SECRET`  | Server | Shared gateway credential, consumed only by the server transport when the contract is registered.                                          |

No UGS service account or database credentials belong in the frontend. Keep secrets out of source control and public environment variables.
