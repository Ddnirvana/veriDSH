# veriDSH brand

The [Web bundle](../../bundle/web-app/cordis.patch.yml) selects this client plugin for Web and Desktop. Keep one brand in the bundle. The upstream `ui-brand-official` package stays intact and its click-triggered background is outside this composition.

The sidebar owns navigation. This plugin supplies `sidebar.brand.mark` and `sidebar.brand.name`, including the local build copy action. The `conversation.hero.frame` layer identifies standalone blank sessions. The `conversation.hero.brand.mark` occupant plays the introduction once per client runtime, then shows the theme-aware mark. Reduced motion, embedded chats and unavailable artwork keep the static mark.

The transparent WebP contains two rows of four 440 × 450 cells. The upper row holds the far wing, wing, whale and chest. The lower row holds the sword arm, free arm, helmet and complete pose. CSS aligns the cells in one coordinate system.

After syncing upstream, check the four slot contracts, the Web bundle selection and the sidebar version copy behavior. Run `pnpm exec vitest run packages/client/ui-brand-veridsh` and `pnpm build`. Open a new Web client and check the first blank session, the next session, collapsed navigation and reduced motion.

## Model experience

The plugin only changes presentation. It contributes no prompts, tools or session events.
