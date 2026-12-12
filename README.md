# RCJA Soccer robot (MakeCode extension)

Simple blocks for the RoboCup Junior micro:bit soccer robot PCB. You get the
motors and the sensor readings. Making the robot play soccer is up to you!

## Add it to your project

1. Open your project at https://makecode.microbit.org
2. Click **Extensions** (in the gear menu, or at the bottom of the block list)
3. Paste **https://github.com/talkingj/pxt-rcja-soccer** into the search box and press Enter
4. Click the **rcja-soccer** card

Three new categories appear: **Motors**, **IR Ball** and **Compass**.

## The blocks

### Motors

| Block | What it does |
|---|---|
| `set motors left (300) right (300)` | Wheel speeds. 1023 = full forward, -1023 = full reverse, 0 = stop. Same speed both sides goes straight; different speeds turn. |
| `stop motors` | Stop both wheels. |

### IR Ball

| Block | What it gives you |
|---|---|
| `ball direction` | Which way the ball is, in degrees. 0 = straight ahead, 90 = right, -90 = left, 180 = behind. |
| `ball strength` | 0-100. Bigger means the ball is closer. |
| `ball seen` | True if the robot can see the ball. |
| `IR sensor (1) reading` | 0-100 for one sensor, to see what each sensor sees. |

The readings take care of themselves: there's no "update" block to remember.

**The LED display turns off** the first time you use an IR Ball block, because the IR
sensors use the same pins. Use **serial write value** and *Show data Device* to see
numbers instead.

### Compass

| Block | What it does |
|---|---|
| `set heading target to current direction` | Point the robot at the other team's goal and run this. Use it **before** any IR Ball block (the compass needs the display to calibrate). |
| `heading error` | How far the robot has turned away, in degrees. Positive = turned right. |

## Example: chase the ball

```blocks
heading.setTarget()
basic.forever(function () {
    if (irBall.ballSeen()) {
        if (irBall.direction() > 20) {
            tank.drive(300, 0)
        } else if (irBall.direction() < -20) {
            tank.drive(0, 300)
        } else {
            tank.drive(400, 400)
        }
    } else {
        tank.stop()
    }
})
```

Things to try next:
* Look at `ball direction` and `ball strength` in *Show data Device* while you move the ball around.
* Turn toward the ball more smoothly: `set motors left (300 + direction × 4) right (300 - direction × 4)`.
* Slow down when `ball strength` is big, so you don't push the ball away.
* When you can't see the ball, use `heading error` to turn back to face the goal.

## How the IR works

The ball flashes infra-red light. Six sensors around the robot count how often they
see it during a short moment (2.5 ms). The sensor that sees it most is the one facing
the ball, and combining all six gives the direction.

| Sensor | Pin | Faces |
|---|---|---|
| 5 | P4 | 0° (forward) |
| 4 | P10 | 60° |
| 3 | P9 | 120° |
| 2 | P7 | 180° (back) |
| 1 | P6 | 240° |
| 6 | P5 | 300° |

## More blocks (under "…more")

For setting up a robot, and for older students:

* **Motors:** `spin`, `left wheel on motor port 1 right wheel on motor port 2` (which port each wheel
  uses), `reverse motor` (if a wheel goes backwards), `motor port 1 speed` (test one
  port), `set motor driver I2C address` (56 for PCF8574A, 32 for PCF8574).
* **IR Ball:** `update IR ball` (one reading for a whole fast loop), `set IR sample time`,
  `set no-ball threshold`, `set IR sensor pin angle` (custom boards).
* **Compass:** `heading correction gain` (spin speed to turn back to the target).

## Setting up a new robot

1. Use `motor port 1 speed 300` on its own and check the left wheel goes forward. Do
   the same for motor port 2. If a wheel goes backwards, add `reverse motor … on`. If the
   wheels are on other ports, use `left wheel on … right wheel on …`.
2. Send `ball direction` to *Show data Device* and walk the ball around the robot:
   about 0 in front, 90 on the right, -90 on the left.

## Supported targets

* for PXT/microbit (micro:bit V2)

## License

MIT
