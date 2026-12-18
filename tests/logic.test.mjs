import test from 'node:test'
import assert from 'node:assert/strict'
import { angle, analysePoints } from '../src/pose.ts'
import {
  describeAreas,
  questions,
  summary,
  timeOptions,
  questionnaireEntry,
} from '../src/observations.ts'
const joint = (x, y, visibility = 0.95) => ({ x, y, visibility })
const blank = () => Array.from({ length: 33 }, () => joint(0.5, 0.5, 0))
test('Pixel aspect ratio is respected', () => {
  assert.equal(angle([joint(0.1, 0.1), joint(0.5, 0.1), joint(0.5, 0.2)], 100, 400), 90)
  assert.equal(angle([joint(0.1, 0.1), joint(0.5, 0.1), joint(0.9, 0.2)], 100, 400), 135)
  assert.equal(angle([joint(0.1, 0.1), joint(0.5, 0.5), joint(0.9, 0.9)], 400, 400), 180)
})
test('Unreliable or multiple poses cannot produce a report', () => {
  assert.throws(() => analysePoints([], 800, 1200), /No clear pose/)
  assert.throws(() => analysePoints([blank(), blank()], 800, 1200), /More than one/)
  const pose = blank()
  pose[11] = joint(0.22, 0.14)
  pose[13] = joint(0.22, 0.26)
  pose[15] = joint(0.32, 0.26, 0.4)
  assert.throws(() => analysePoints([pose], 800, 1200), /unclear/)
  pose[15] = joint(0.221, 0.26)
  assert.throws(() => analysePoints([pose], 800, 1200), /unclear/)
  pose[15] = joint(1.06, 0.26)
  assert.throws(() => analysePoints([pose], 800, 1200), /unclear/)
})
test('Partial views make no bilateral claim and no coordinates persist', () => {
  const pose = blank()
  pose[11] = joint(0.22, 0.14)
  pose[13] = joint(0.22, 0.26)
  pose[15] = joint(0.32, 0.26)
  const { entry } = analysePoints([pose], 800, 1200)
  assert.equal(entry.title, 'Partial view of posture')
  assert.match(entry.details[0][1], /other side was unclear/)
  assert.doesNotMatch(JSON.stringify(entry), /visibility|0\.22|segments|points/)
})
test('Orders by image side and describes one bent arm and two bent knees', () => {
  const p = blank()
  p[11] = joint(0.8, 0.2)
  p[13] = joint(0.8, 0.4)
  p[15] = joint(0.8, 0.6)
  p[12] = joint(0.2, 0.2)
  p[14] = joint(0.2, 0.4)
  p[16] = joint(0.4, 0.4)
  p[23] = joint(0.6, 0.55)
  p[25] = joint(0.75, 0.55)
  p[27] = joint(0.75, 0.88)
  p[24] = joint(0.4, 0.55)
  p[26] = joint(0.25, 0.55)
  p[28] = joint(0.25, 0.88)
  const { entry } = analysePoints([p], 800, 1200)
  assert.match(entry.title, /One elbow looks more bent/)
  assert.match(entry.details[0][1], /90° and about 180°/)
  assert.match(entry.details[1][1], /Both knees look bent/)
})
test('Body distribution is descriptive', () => {
  const [la, ra, ll, rl, trunk, unsure] = questions[2].options
  assert.equal(describeAreas([unsure]), 'Movement observations')
  assert.equal(describeAreas([la]), 'Left arm')
  assert.equal(describeAreas([ll, rl]), 'Both legs')
  assert.equal(describeAreas([ra, rl]), 'Right arm and leg')
  assert.equal(describeAreas([la, rl]), 'Left arm and right leg')
  assert.equal(describeAreas([la, ll, rl, ra, trunk]), 'Both arms and both legs and head or trunk')
})
test('Age limits first-noticed choices and regression prompts follow-up', () => {
  assert.equal(timeOptions('Under 6 months').includes('In adulthood'), false)
  assert.equal(timeOptions('1–4 years').includes('Between 5 and 17 years old'), false)
  assert.equal(timeOptions('Unsure').length, 6)
  const entry = questionnaireEntry(
    questions.map((q) => [q.options[1]]),
    ' Harder to eat.  ',
  )
  assert.equal(entry.lostSkills, true)
  assert.match(summary(entry), /prompt medical assessment/)
  assert.match(summary(entry), /Harder to eat\./)
  assert.match(summary(entry), /cannot confirm or rule out/)
})
