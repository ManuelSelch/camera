import express from "express";
import { Notify } from './notify.js';
import fs from "node:fs";
import { dirname } from "node:path";

const app = express();
const port = Number(process.env.PORT ?? 3006);
const devicesFile = process.env.DEVICES_FILE ?? "data/devices.json";

const notify = new Notify();

function readDevicesFile() {
    if (!fs.existsSync(devicesFile)) {
        return [];
    }
    const data = fs.readFileSync(devicesFile, 'utf-8');
    return JSON.parse(data);
}

function writeDevicesFile(devices) {
    fs.mkdirSync(dirname(devicesFile), { recursive: true });
    fs.writeFileSync(devicesFile, JSON.stringify(devices, null, 2), { mode: 0o600 });
}


app.use(express.json());

app.post('/', (req, res) => {
    let devices = readDevicesFile()
    notify.sendTo(devices)
    res.status(200).json({sentTo: devices});
});

app.get('/register', (req, res) => {
    const device = req.query.device;

    if (!device) {
        return res.status(200).json({ message: 'Device parameter is required' });
    }

    const devices = readDevicesFile();

    if (devices.includes(device)) {
        return res.status(200).json({ message: 'Device is already registered' });
    }

    devices.push(device);
    writeDevicesFile(devices);

    return res.status(200).json({ message: 'Device registered successfully' });
});

app.get('/unregister', (req, res) => {
    var device = req.query.device;

    if (!device) {
        return res.status(200).json({ message: 'Device parameter is required' });
    }

    const devices = readDevicesFile();

    const index = devices.indexOf(device); 

    if (index == -1) {
        return res.status(200).json({ message: 'Device is not registered' });
    }

    devices.splice(index, 1);

    writeDevicesFile(devices);

    return res.status(200).json({ message: 'Device unregistered successfully' });
});

app.get('/devices', (req, res) => {
    const devices = readDevicesFile();

    return res.status(200).json({ devices: devices });
});



app.listen(port, '0.0.0.0', () => {
    console.log(`Server is listening on port ${port}`);
});


