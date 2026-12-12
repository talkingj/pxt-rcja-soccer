/**
 * Motor ports on the robot PCB. Port 1 to 4 are the plugs marked J3 to J6.
 */
enum MotorPort {
    //% block="motor port 1"
    Port1 = 0,
    //% block="motor port 2"
    Port2 = 1,
    //% block="motor port 3"
    Port3 = 2,
    //% block="motor port 4"
    Port4 = 3
}

/**
 * Tank (differential) drive for the robot PCB.
 * Speed: PWM on P2 P8 P0 P1. Direction: PCF8574A I/O expander over I2C.
 */
//% color="#1c7ed6" icon="" block="Motors"
//% groups='["Motors", "Setup", "Testing"]'
namespace tank {
    // fixed by the PCB
    const PWM_PINS = [AnalogPin.P2, AnalogPin.P8, AnalogPin.P0, AnalogPin.P1]
    // PCF8574A bit values for IN1 / IN2 of each connector
    const IN1 = [64, 32, 4, 2]
    const IN2 = [128, 16, 8, 1]

    let address = 56            // 0x38: PCF8574A with A0-A2 to GND
    let leftPort = MotorPort.Port1
    let rightPort = MotorPort.Port2
    let flip = [1, 1, 1, 1]
    let speeds = [0, 0, 0, 0]
    let lastByte = -1           // last byte sent, so unchanged writes are skipped
    let ready = false

    function setup(): void {
        for (let i = 0; i < 4; i++) {
            pins.analogWritePin(PWM_PINS[i], 0)
            pins.analogSetPeriod(PWM_PINS[i], 1000)   // 1 kHz instead of 50 Hz
        }
        ready = true
    }

    // send all four speeds: one I2C byte for direction (only if it changed)
    // and four PWM writes
    function apply(): void {
        if (!ready) setup()
        let dirByte = 0
        for (let i = 0; i < 4; i++) {
            const s = speeds[i] * flip[i]
            if (s > 0) dirByte += IN1[i]
            else if (s < 0) dirByte += IN2[i]
            else dirByte += IN1[i] + IN2[i]           // both high = brake
        }
        if (dirByte != lastByte) {
            pins.i2cWriteNumber(address, dirByte, NumberFormat.UInt8LE, false)
            lastByte = dirByte
        }
        for (let j = 0; j < 4; j++) {
            pins.analogWritePin(PWM_PINS[j], Math.min(1023, Math.abs(Math.round(speeds[j]))))
        }
    }

    /**
     * Set the speed of the left and right wheels.
     * 1023 = full forward, -1023 = full reverse, 0 = stop.
     * Same speed both sides drives straight; different speeds turn.
     * @param left left wheel speed, eg: 300
     * @param right right wheel speed, eg: 300
     */
    //% block="set motors left $left right $right"
    //% left.min=-1023 left.max=1023 right.min=-1023 right.max=1023
    //% group="Motors" weight=100
    export function drive(left: number, right: number): void {
        for (let i = 0; i < 4; i++) speeds[i] = 0
        speeds[leftPort] = Math.constrain(left, -1023, 1023)
        speeds[rightPort] = Math.constrain(right, -1023, 1023)
        apply()
    }

    /**
     * Spin on the spot. Positive = clockwise (right), negative = left.
     * @param speed eg: 300
     */
    //% block="spin $speed"
    //% speed.min=-1023 speed.max=1023
    //% group="Motors" weight=90
    //% advanced=true
    export function spin(speed: number): void {
        drive(speed, -speed)
    }

    /**
     * Brake all motors.
     */
    //% block="stop motors"
    //% group="Motors" weight=80
    export function stop(): void {
        for (let i = 0; i < 4; i++) speeds[i] = 0
        apply()
    }

    /**
     * Which motor port the left and right wheels are plugged into.
     */
    //% block="left wheel on $left right wheel on $right"
    //% left.defl=MotorPort.Port1 right.defl=MotorPort.Port2
    //% group="Setup" weight=70
    //% advanced=true
    export function setMotors(left: MotorPort, right: MotorPort): void {
        leftPort = left
        rightPort = right
    }

    /**
     * Make a motor spin the other way, if it was wired backwards
     * or is mounted mirrored.
     */
    //% block="reverse motor $port $reversed"
    //% reversed.shadow="toggleOnOff"
    //% group="Setup" weight=60
    //% advanced=true
    export function reverse(port: MotorPort, reversed: boolean): void {
        flip[port] = reversed ? -1 : 1
        lastByte = -1                                // force a resend
    }

    /**
     * I2C address of the PCF8574 direction chip.
     * 56 (0x38) for a PCF8574A, 32 (0x20) for a PCF8574, with A0-A2 to GND.
     * @param addr eg: 56
     */
    //% block="set motor driver I2C address $addr"
    //% group="Setup" weight=50
    //% advanced=true
    export function setAddress(addr: number): void {
        address = addr
        lastByte = -1
    }

    /**
     * Run one motor by itself, for testing which is which.
     * @param speed eg: 300
     */
    //% block="motor $port speed $speed"
    //% speed.min=-1023 speed.max=1023
    //% group="Testing" weight=40
    //% advanced=true
    export function setMotor(port: MotorPort, speed: number): void {
        speeds[port] = Math.constrain(speed, -1023, 1023)
        apply()
    }
}
