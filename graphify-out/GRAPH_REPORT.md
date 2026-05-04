# Graph Report - seeker-solana  (2026-05-05)

## Corpus Check
- 11 files · ~5,704 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 33 nodes · 44 edges · 6 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]

## God Nodes (most connected - your core abstractions)
1. `showToast()` - 12 edges
2. `normalizeType()` - 5 edges
3. `loadProfile()` - 5 edges
4. `loadFeed()` - 5 edges
5. `createProfile()` - 5 edges
6. `loadBookmarkIds()` - 3 edges
7. `handleLike()` - 3 edges
8. `createDemoUser()` - 2 edges
9. `createProfile()` - 2 edges
10. `getLocalSupabaseConfig()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `handleLike()` --calls--> `normalizeType()`  [EXTRACTED]
  src/App.tsx → src/App.tsx  _Bridges community 2 → community 1_
- `loadMatches()` --calls--> `showToast()`  [EXTRACTED]
  src/App.tsx → src/App.tsx  _Bridges community 1 → community 0_

## Communities

### Community 0 - "Community 0"
Cohesion: 0.33
Nodes (3): handleSignIn(), handleSignOut(), loadMatches()

### Community 1 - "Community 1"
Cohesion: 0.33
Nodes (6): handleBookmark(), handleLike(), handleSignUp(), loadBookmarks(), showToast(), upgradeToPremium()

### Community 2 - "Community 2"
Cohesion: 0.7
Nodes (5): createProfile(), loadBookmarkIds(), loadFeed(), loadProfile(), normalizeType()

### Community 3 - "Community 3"
Cohesion: 1.0
Nodes (2): createDemoUser(), createProfile()

### Community 4 - "Community 4"
Cohesion: 1.0
Nodes (2): createDemoUser(), getLocalSupabaseConfig()

### Community 5 - "Community 5"
Cohesion: 1.0
Nodes (2): extractCopyBlocks(), openLineStream()

## Knowledge Gaps
- **Thin community `Community 3`** (3 nodes): `createDemoUser()`, `createProfile()`, `create_demo_user.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 4`** (3 nodes): `createDemoUser()`, `getLocalSupabaseConfig()`, `add_demo_user_local.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 5`** (3 nodes): `extractCopyBlocks()`, `openLineStream()`, `restore-cluster-backup-seeker.mjs`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `showToast()` connect `Community 1` to `Community 0`, `Community 2`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `normalizeType()` connect `Community 2` to `Community 0`, `Community 1`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Why does `loadProfile()` connect `Community 2` to `Community 0`, `Community 1`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._