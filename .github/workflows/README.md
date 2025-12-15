# GitHub Actions Workflows

This directory contains GitHub Actions workflows for CI/CD.

## Workflows

### ci.yml (Full Version with Email Notifications)

This workflow runs tests on every push and sends email notifications when tests fail.

**Features:**
- Runs tests on Node.js 18.x and 20.x
- Runs linter
- Runs tests with coverage
- Sends email notification on failure (requires email configuration)
- Creates PR comments on failure

**Required Secrets:**
- `EMAIL_USERNAME`: Your email address (for SMTP)
- `EMAIL_PASSWORD`: Your email app password or SMTP password
- `NOTIFICATION_EMAIL`: Email address to receive failure notifications

**Setup Instructions:**
1. Go to your repository Settings → Secrets and variables → Actions
2. Add the required secrets listed above
3. For Gmail, you'll need to:
   - Enable 2-factor authentication
   - Generate an App Password (not your regular password)
   - Use the App Password as `EMAIL_PASSWORD`

### ci-simple.yml (Simple Version - GitHub Notifications Only)

This is a simpler version that relies on GitHub's built-in email notifications.

**Features:**
- Runs tests on Node.js 18.x and 20.x
- Runs linter
- Runs tests with coverage
- GitHub automatically sends email notifications for workflow failures (if enabled in your GitHub settings)

**No additional setup required!** GitHub will automatically email you when workflows fail if you have email notifications enabled in your GitHub account settings.

## Enabling GitHub Email Notifications

To receive email notifications from GitHub when workflows fail:

1. Go to GitHub Settings → Notifications
2. Under "Actions", check:
   - ✅ Email
   - ✅ Workflow run failures
   - ✅ Workflow run cancellations

## Which Workflow Should I Use?

- **Use `ci-simple.yml`** if you want to rely on GitHub's built-in notifications (recommended for simplicity)
- **Use `ci.yml`** if you need custom email notifications with more control over the email content

## Disabling a Workflow

To disable a workflow, simply rename the `.yml` file to `.yml.disabled` or delete it.

