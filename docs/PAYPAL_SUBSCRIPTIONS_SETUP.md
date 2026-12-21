# PayPal subscriptions setup

This integration uses PayPal Subscriptions for NEXUS BOT Premium. It supports the monthly plan (4.99 EUR) and yearly plan (49.99 EUR), with one subscription per Discord server.

## 1. Create the PayPal app and plans

1. In the PayPal Developer Dashboard, create a REST app for NEXUS BOT.
2. Create one product named **NEXUS BOT Premium**.
3. Create two active billing plans for that product:
   - Monthly: 4.99 EUR, every 1 month.
   - Yearly: 49.99 EUR, every 1 year.
4. Copy the two plan IDs. The app expects the exact IDs returned by PayPal; do not use the product ID in their place.
5. Start with the Sandbox app and Sandbox plans. Switch to Live only after sandbox approval, cancellation, renewal and webhook tests pass.

The NEXUS BOT 3-day trial is managed by CONTROL. Do not add a second PayPal trial period to these plans.

## 2. Configure Cloudflare Pages variables and secrets

Set these values in the **production and preview** environments of the nexus-control Pages project:

| Name | Type | Value |
|---|---|---|
| PAYPAL_MODE | Variable | sandbox for testing; live for real payments |
| PAYPAL_CLIENT_ID | Secret | Client ID for the matching Sandbox or Live REST app |
| PAYPAL_CLIENT_SECRET | Secret | Client secret for that same app |
| PAYPAL_PLAN_MONTHLY_ID | Variable | Monthly plan ID |
| PAYPAL_PLAN_YEARLY_ID | Variable | Yearly plan ID |
| PAYPAL_WEBHOOK_ID | Secret | Webhook ID registered for the same PayPal app |

Keep Sandbox credentials, plan IDs and webhook ID separate from Live credentials. Never commit credentials to GitHub or put the client secret in frontend code.

FRONTEND_URL must point to the deployed NEXUS CONTROL origin.

## 3. Register the webhook

Create a webhook for this HTTPS URL:

https://nexus-control-eot.pages.dev/api/premium/webhook

Subscribe to these event types:

- BILLING.SUBSCRIPTION.ACTIVATED
- BILLING.SUBSCRIPTION.UPDATED
- BILLING.SUBSCRIPTION.CANCELLED
- BILLING.SUBSCRIPTION.EXPIRED
- BILLING.SUBSCRIPTION.SUSPENDED
- BILLING.SUBSCRIPTION.PAYMENT.FAILED
- PAYMENT.SALE.COMPLETED
- PAYMENT.SALE.REFUNDED
- PAYMENT.SALE.REVERSED

Copy the webhook ID into PAYPAL_WEBHOOK_ID. The endpoint verifies each notification with PayPal before changing entitlements and ignores duplicate event IDs.

## 4. What the integration does

- A server administrator or owner starts checkout from the Premium page.
- CONTROL creates a PayPal subscription and redirects the administrator to PayPal approval.
- The server's Discord guild ID is attached as PayPal custom_id.
- A verified activation or completed-payment webhook writes premium_monthly or premium_yearly with the next billing time.
- Verified cancellation, expiry, suspension, failed payment, refund or reversal events remove the active entitlement.
- Administrators can cancel a PayPal subscription from the Premium page.
- The BOT refreshes entitlements from CONTROL; the frontend never receives PayPal client secrets.

## 5. Before enabling Live payments

- Test monthly and yearly checkout in Sandbox.
- Test approval, duplicate webhook delivery, failed payment, cancellation, refund and expiry.
- Confirm the BOT grants and removes Premium for the correct Discord guild.
- Confirm the Terms and Privacy pages and support contact are published and linked from the checkout experience.
- Only then change PAYPAL_MODE and the credentials/plan/webhook IDs to the Live values.

The code does not perform a real payment until valid PayPal credentials and plan IDs are configured.