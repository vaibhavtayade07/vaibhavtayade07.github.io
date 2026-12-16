import type { FC } from 'react'
import { AboutMe, OneDay, Range, Start, Studio } from './early'
import { Library, ThreePapers, Treta } from './office'
import { Airport, Bench, Venxr } from './sites'
import { Contact, Forest } from './home'

/** Scene for each chapter id in story.ts */
export const SCENES: Record<string, FC> = {
  start: Start,
  me: AboutMe,
  bronze: Range,
  studio: Studio,
  'one-day': OneDay,
  treta: Treta,
  library: Library,
  'three-papers': ThreePapers,
  airport: Airport,
  venxr: Venxr,
  bench: Bench,
  forest: Forest,
  contact: Contact,
}
