import apn from "apn";

function requiredEnv(name) {
    const value = process.env[name];
    if (!value) throw new Error(`${name} is required`);
    return value;
}

export class Notify {
    constructor() {
        const production = process.env.APNS_PRODUCTION ?? "false";
        if (!["true", "false"].includes(production)) throw new Error("APNS_PRODUCTION must be true or false");

        this.topic = process.env.APNS_TOPIC ?? "de.selch.Sprechanlage";
        this.apnProvider = new apn.Provider({
            token: {
                key: requiredEnv("APNS_KEY_PATH"),
                keyId: requiredEnv("APNS_KEY_ID"),
                teamId: requiredEnv("APNS_TEAM_ID")
            },
            production: production === "true"
        });
    }

    sendTo(devices) {
        let note = new apn.Notification();
        note.expiry = Math.floor(Date.now() / 1000) + 3600;
        note.badge = 3;
        note.sound = "ping.aiff";
        note.alert = "Eingang";
        note.payload = {'messageFrom': ''};
        note.topic = this.topic;

        this.apnProvider.send(note, devices).then(({ sent, failed }) => {
            console.log(`APNs: ${sent.length} sent, ${failed.length} failed`);
        }).catch((error) => {
            console.error("APNs send failed:", error.message);
        });
    }
}