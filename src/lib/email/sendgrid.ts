// EMAIL_FROM must be an address on a domain authenticated in SendGrid (forwardontics.com).

export async function sendEmail({
    to,
    subject,
    html,
    text,
}: {
    to: string;
    subject: string;
    html: string;
    text: string;
}): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        console.error("sendEmail: SENDGRID_API_KEY or EMAIL_FROM is not configured, skipping email send");
        return;
    }

    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            personalizations: [{ to: [{ email: to }] }],
            from: { email: from },
            subject,
            content: [
                { type: "text/plain", value: text },
                { type: "text/html", value: html },
            ],
            tracking_settings: {
                click_tracking: { enable: false },
            },
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new Error(`SendGrid send failed (${response.status}): ${body}`);
    }
}
