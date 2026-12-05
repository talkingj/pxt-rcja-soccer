// Only compiled when testing the extension itself (not when a team imports it).
// A simple chase-the-ball program using only the main blocks.
heading.setTarget()
basic.forever(function () {
    if (irBall.ballSeen()) {
        const steer = irBall.direction() * 4
        tank.drive(300 + steer, 300 - steer)
    } else {
        tank.stop()
    }
    serial.writeValue("dir", irBall.direction())
    serial.writeValue("str", irBall.strength())
    serial.writeValue("ir5", irBall.sensorReading(IrSensor.S5))
})
