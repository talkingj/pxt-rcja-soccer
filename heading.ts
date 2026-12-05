/**
 * Compass heading hold: remember which way the robot started facing,
 * then get a turn correction to face that way again.
 */
//% color="#2f9e44" icon="" block="Compass"
namespace heading {
    let target = 0
    let err = 0

    /**
     * Remember the direction the robot is facing now as "forward".
     * The first compass read runs calibration, which needs the LED display,
     * so this turns the display back on for a moment if the IR sensors
     * have already switched it off.
     */
    //% block="set heading target to current direction"
    //% weight=100
    export function setTarget(): void {
        if (irBall.isReady()) {
            led.enable(true)
            target = input.compassHeading()
            irBall.init()                  // display off again, pull-ups back on
        } else {
            target = input.compassHeading()
        }
    }

    /**
     * Degrees off the target heading, -180 to 180.
     * Positive = turned too far right (clockwise).
     */
    //% block="heading error"
    //% weight=90
    export function error(): number {
        err = input.compassHeading() - target
        while (err > 180) err -= 360
        while (err < -180) err += 360
        return err
    }

    /**
     * Spin speed that turns the robot back to the target heading:
     * minus heading error times gain. Feed it into "spin".
     * @param gain eg: 4
     */
    //% block="heading correction gain $gain"
    //% weight=80
    //% advanced=true
    export function correction(gain: number): number {
        return 0 - error() * gain
    }
}
