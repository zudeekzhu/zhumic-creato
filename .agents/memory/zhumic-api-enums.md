---
name: Zhumic API enum constraints
description: Exact allowed values for generated API enum types; wrong values cause TS errors
---

# Generated API Enum Values

Always import enum types from @workspace/api-client-react, never define local string union types.

## ImageGenInputSize
'512x512' | '768x768' | '1024x1024'  (NOT '768x512' or '512x768')

## ImageGenInputStyle
'Anime' | 'Manhwa' | 'Realistic' | 'Chibi' | 'Manga'

## VideoGenInputStyle
'Anime' | 'Manhwa' | 'Realistic'  (NOT 'Chibi', 'Cinematic')

## PoseGenInputPoseType
'Standing' | 'Running' | 'Fighting' | 'Crying' | 'Laughing' | 'Angry' | 'Sitting' | 'Falling'  (NOT 'Flying')

## PoseGenInputAngle
'Front' | 'Side' | '3/4 View' | 'Back'

## StyleTransferInputTargetStyle
'Manhwa' | 'Shonen' | 'Shojo' | 'Chibi' | 'Moe' | 'Realistic'  (NOT 'Anime', 'Watercolor', 'Ink')

## StoryGenInputGenre
'Shonen' | 'Shojo' | 'Seinen' | 'Comedy' | 'Horror' | 'Fantasy'  (NOT 'Romance', 'Sci-Fi')

## StoryGenInputLength
'Short' | 'Medium' | 'Long'

## useClearHistory mutate signature
mutate(undefined, callbacks)  — NOT mutate({}, callbacks)  — it's a void mutation

**Why:** Orval codegen derives enums strictly from the OpenAPI spec. Any value outside the enum fails TypeScript compilation. Always check api.schemas.ts before adding new options.
