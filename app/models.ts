export type DifficultyTier = "beginner" | "elementary"
export interface VocabWord {
 id:string; themeId:string; english:string; indonesian:string; visualCue:string
 phoneticHint?:string; exampleSentenceEn:string; exampleSentenceId:string
 difficulty:DifficultyTier; clue:string; encouragement?:string
}
export interface WordProgress {
 wordId:string; masteryLevel:number; correctStreak:number; totalAttempts:number
 totalMistakes:number; lastReviewedAt:string; nextReviewAt:string
}
export interface AdhdSettings {
 antiImpulsivityLock:boolean; speechRate:0.75|1; lowStimulationMode:boolean
 wordsPerSession:3|5; soundEffectsEnabled:boolean; speech:boolean; depth:boolean
}
export type ExerciseType="introduce"|"match_meaning"|"spell_word"
export interface SessionCard {
 id:string; wordId:string; exerciseType:ExerciseType; attemptsInSession:number; resolved:boolean
 review?:boolean
}
export type Pack={id:string; name:string; subtitle:string; words:VocabWord[]}
export type Profile={rail?:import("./rail/network").Rail;cafe?:import("./cafe/orders").CafeState;concert?:import("./concert/session").Session;concertAwarded?:boolean;flight?:import("./sky/flight").Flight;otherStory?:import("./episode").Bookmark;story?:import("./episode").Bookmark; stars:number; settings:AdhdSettings; progress:Record<string,WordProgress>; days:string[]; custom?:Pack; theme:string}
