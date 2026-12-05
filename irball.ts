/**
 * The six IR receivers on the robot PCB, numbered as on the silkscreen (U1-U6)
 */
enum IrSensor {
    //% block="1"
    S1 = 1,
    //% block="2"
    S2 = 2,
    //% block="3"
    S3 = 3,
    //% block="4"
    S4 = 4,
    //% block="5"
    S5 = 5,
    //% block="6"
    S6 = 6
}

/**
 * IR ball sensing by pulse counting.
 * The ball flashes infra-red light. Each sensor counts how often it sees
 * it during a short moment (2.5 ms). The sensor that sees it most is
 * closest to the ball; combining all six gives the direction.
 */
//% color="#e8590c" icon="" block="IR Ball"
//% groups='["Readings", "Setup"]'
namespace irBall {
    // IR_1..IR_6 -> P6 P7 P9 P10 P4 P5 (J2 edge pads 33 32 26 25 35 34)
    let sensorPins = [DigitalPin.P6, DigitalPin.P7, DigitalPin.P9,
        DigitalPin.P10, DigitalPin.P4, DigitalPin.P5]
    // facing angle of each sensor from the PCB layout: 0 = forward,
    // clockwise seen from above. Sensor 5 forward, then clockwise
    // 4, 3, 2 (straight back), 1, 6
    let sensorAngles = [240, 180, 120, 60, 0, 300]

    let sampleUs = 2500        // ~3 ball modulation cycles
    let threshold = 5          // strength % below this = no ball
    let cosA: number[] = []
    let sinA: number[] = []
    let counts = [0, 0, 0, 0, 0, 0]
    let samples = 0
    let dir = 0
    let str = 0
    let ready = false
    let lastUpdate = -1000000  // running time (us) of the last update

    /**
     * Set up the IR pins. Called automatically by the first reading.
     * Turns the LED display off, because the IR sensors share its pins.
     */
    export function init(): void {
        led.enable(false)
        cosA = []
        sinA = []
        for (let i = 0; i < 6; i++) {
            pins.setPull(sensorPins[i], PinPullMode.PullUp)
            cosA.push(Math.cos(sensorAngles[i] * Math.PI / 180))
            sinA.push(Math.sin(sensorAngles[i] * Math.PI / 180))
        }
        ready = true
    }

    /** true once the IR pins have been set up (LED display is off) */
    export function isReady(): boolean {
        return ready
    }

    /**
     * Take a fresh reading of all six sensors now (2.5 ms).
     * You don't need this: the reading blocks do it by themselves.
     * Use it at the top of a fast loop so every block in that loop
     * uses the same reading.
     */
    //% block="update IR ball"
    //% group="Setup" weight=60
    //% advanced=true
    export function update(): void {
        if (!ready) init()
        lastUpdate = input.runningTimeMicros()
        for (let i = 0; i < 6; i++) counts[i] = 0
        samples = 0
        const end = input.runningTimeMicros() + sampleUs
        while (input.runningTimeMicros() < end) {
            for (let j = 0; j < 6; j++) {
                // pin reads 0 when it sees IR
                counts[j] += 1 - pins.digitalReadPin(sensorPins[j])
            }
            samples++
        }
        let x = 0
        let y = 0
        let best = 0
        for (let k = 0; k < 6; k++) {
            x += counts[k] * cosA[k]
            y += counts[k] * sinA[k]
            if (counts[k] > best) best = counts[k]
        }
        str = Math.round(best * 100 / Math.max(1, samples))
        dir = Math.atan2(y, x) * 180 / Math.PI
    }

    // readings older than 10 ms are refreshed automatically, so there's
    // no update block to forget; several readings in one loop share a sample
    function fresh(): void {
        if (input.runningTimeMicros() - lastUpdate > 10000) update()
    }

    /**
     * Which way the ball is, in degrees.
     * 0 = straight ahead, 90 = right, -90 = left, 180 or -180 = behind.
     */
    //% block="ball direction"
    //% group="Readings" weight=100
    export function direction(): number {
        fresh()
        return Math.round(dir)
    }

    /**
     * How strongly the ball is seen, 0-100. Bigger = closer.
     */
    //% block="ball strength"
    //% group="Readings" weight=90
    export function strength(): number {
        fresh()
        return str
    }

    /**
     * True if the robot can see the ball.
     */
    //% block="ball seen"
    //% group="Readings" weight=80
    export function ballSeen(): boolean {
        fresh()
        return str >= threshold
    }

    /**
     * How strongly one sensor sees the ball, 0-100.
     */
    //% block="IR sensor $sensor reading"
    //% group="Readings" weight=70
    export function sensorReading(sensor: IrSensor): number {
        fresh()
        return Math.round(counts[Math.constrain(sensor, 1, 6) - 1] * 100 / Math.max(1, samples))
    }

    /**
     * How long each reading samples the sensors, in microseconds.
     * About 3 ball pulse cycles (2500) works well. Longer = steadier, slower.
     * @param us eg: 2500
     */
    //% block="set IR sample time $us µs"
    //% us.min=500 us.max=20000
    //% group="Setup" weight=50
    //% advanced=true
    export function setSampleTime(us: number): void {
        sampleUs = Math.max(100, us)
    }

    /**
     * Strength below which "ball seen" is false (default 5).
     * @param percent eg: 5
     */
    //% block="set no-ball threshold $percent percent"
    //% percent.min=0 percent.max=100
    //% group="Setup" weight=40
    //% advanced=true
    export function setThreshold(percent: number): void {
        threshold = percent
    }

    /**
     * Change the pin or facing angle of one sensor, for a custom board.
     * Angle: 0 = forward, clockwise seen from above.
     * @param angle eg: 0
     */
    //% block="set IR sensor $sensor pin $pin angle $angle"
    //% angle.min=0 angle.max=359
    //% group="Setup" weight=30
    //% advanced=true
    export function setSensor(sensor: IrSensor, pin: DigitalPin, angle: number): void {
        const i = Math.constrain(sensor, 1, 6) - 1
        sensorPins[i] = pin
        sensorAngles[i] = angle
        if (ready) init()
    }
}
