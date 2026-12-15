export type Aspect = '1:1' | '4:5'
export type Theme = 'dark' | 'light'

export interface Post {
  id: string
  /** Cover photo (first slide) */
  imageId: string
  /** Further slides of a multi-photo post */
  extraIds?: string[]
  pinned: boolean
  reel: boolean
  views: string
  /** Focus point of the crop, 0..100 */
  posX: number
  posY: number
  /** 1..3 */
  zoom: number
}

export interface Highlight {
  id: string
  title: string
  coverId: string | null
  storyIds: string[]
}

export interface Profile {
  id: string
  draftName: string
  username: string
  displayName: string
  avatarId: string | null
  hasStory: boolean
  bio: string
  link: string
  postsOverride: string
  followers: string
  following: string
  highlights: Highlight[]
  posts: Post[]
}

export interface AppData {
  version: 1
  profiles: Profile[]
  activeId: string
  theme: Theme
  aspect: Aspect
}
