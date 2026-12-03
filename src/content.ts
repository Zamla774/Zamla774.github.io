// All site copy and server facts live here. Update this file to change text,
// addresses, staff slots or contact details without touching layout.

export const brand = {
  name: 'DOPAMINE SMP',
  wordmark: 'Dopamine',
  tagline: 'YOUR ADVENTURE. YOUR ECONOMY. YOUR COMMUNITY.',
  blurb: 'A Minecraft survival community built around adventure, creativity, survival and friendship.',
}

export const server = {
  java: {
    edition: 'Java Edition',
    host: 'paid55.skilloraclouds.com',
    port: '20021',
    address: 'paid55.skilloraclouds.com:20021',
  },
  bedrock: {
    edition: 'Bedrock Edition',
    host: 'paid55.skilloraclouds.com',
    port: '20029',
    address: 'paid55.skilloraclouds.com:20029',
  },
}

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'Skin Customizer', href: '/#skin' },
  { label: 'About Us', href: '/about' },
  { label: 'Connect', href: '/#connect' },
  { label: 'Team', href: '/#team' },
  { label: 'Support', href: '/#support' },
]

export const hero = {
  badge: 'Java + Bedrock crossplay',
  titleTop: 'ENTER THE WORLD OF',
  titleBottom: 'DOPAMINE',
  tagline: 'Your adventure. Your economy. Your community.',
  description:
    'Experience an exciting Minecraft survival adventure with a beautiful spawn, player-driven economy, friendly community, and an active staff team.',
  primary: { label: 'JOIN THE SERVER', href: '/#connect' },
  secondary: { label: 'EXPLORE FEATURES', href: '/#features' },
  tertiary: { label: 'CREATE YOUR SKIN', href: '/#skin' },
}

export const highlights = [
  { title: 'Beautiful Custom Spawn', icon: 'Mountain', note: 'A spawn worth exploring' },
  { title: 'Economy System', icon: 'Wallet', note: 'Earn, trade, build' },
  { title: 'Friendly Players', icon: 'Users', note: 'A welcoming start' },
  { title: 'Active Community', icon: 'MessageCircle', note: 'People online together' },
  { title: 'Helpful Admin Team', icon: 'ShieldCheck', note: 'Staff who show up' },
  { title: 'Player Support', icon: 'LifeBuoy', note: 'Help when you need it' },
]

export const features = [
  {
    title: 'Beautiful Spawn',
    description: 'Explore our beautifully designed spawn.',
    detail: 'A hand-built hub that sets the tone before you take your first step into survival.',
    icon: 'Mountain',
  },
  {
    title: 'Economy',
    description: 'Earn money, trade, and build your wealth.',
    detail: 'A player-driven economy where the work you put in is the value you get out.',
    icon: 'Wallet',
  },
  {
    title: 'Friendly Community',
    description: 'Meet helpful and welcoming players.',
    detail: 'New players are the point, not an inconvenience. Ask a question and someone answers.',
    icon: 'Users',
  },
  {
    title: 'Active Staff',
    description: 'Get assistance from our administration team.',
    detail: 'Administrators and moderators who are present, fair and reachable.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Survival Adventure',
    description: 'Explore and create your own journey.',
    detail: 'Gather, build, mine and explore at your own pace. Your story, your base, your call.',
    icon: 'Compass',
  },
  {
    title: 'Player Support',
    description: 'Get help when you need it.',
    detail: 'Stuck, lost or reporting a problem? Our support team is one message away.',
    icon: 'LifeBuoy',
  },
]

export const connectGuide = {
  java: [
    'Open Minecraft: Java Edition and go to Multiplayer.',
    'Choose Add Server and paste paid55.skilloraclouds.com:20021 into the server address.',
    'Save, select Dopamine SMP and press Join Server.',
  ],
  bedrock: [
    'Open Minecraft: Bedrock Edition and go to Play, then Servers.',
    'Choose Add Server. Address: paid55.skilloraclouds.com — Port: 20029.',
    'Save, select Dopamine SMP and press Play. On phones and Windows you can add servers directly.',
  ],
}

export const about = {
  title: 'MORE THAN JUST A SERVER. IT’S A COMMUNITY.',
  intro:
    'Dopamine SMP is a Minecraft community built around adventure, creativity, survival, and friendship. Our goal is to provide an enjoyable Minecraft experience where players can explore, build, trade, and create unforgettable memories.',
  sections: [
    {
      title: 'Our Story',
      icon: 'Sparkles',
      body: 'Dopamine SMP started with a simple idea: a survival world that feels worth logging into. Instead of stacking plugins until the game disappears, we focus on the things that make Minecraft last — a world you want to explore, an economy you can actually play with, and people who are glad you joined.',
    },
    {
      title: 'Our Community',
      icon: 'Users',
      body: 'Our community is the reason the server exists. Players share builds, trade resources, team up for projects and help newcomers find their feet. Whether you want to build quietly in the corner of the map or run a shop in the middle of it, there is room for you here.',
    },
    {
      title: 'Beautiful Spawn',
      icon: 'Mountain',
      body: 'Every journey on Dopamine SMP begins at spawn: a hand-built hub designed to be explored rather than skipped. It is the first impression of the world, and it is built to match the adventure that follows.',
    },
    {
      title: 'Economy & Trading',
      icon: 'Wallet',
      body: 'A player-driven economy gives every hour of play a purpose. Earn money through survival and trade, then spend it on the gear, land or projects you care about. The market is shaped by players, not by a shop wall.',
    },
    {
      title: 'Friendly Players',
      icon: 'Heart',
      body: 'We ask for one thing above all: be decent to each other. That simple rule is what makes the server welcoming to new players and worth staying in for the people who have been here a while.',
    },
    {
      title: 'Our Administration Team',
      icon: 'ShieldCheck',
      body: 'Dopamine SMP is looked after by an attentive staff team of owners, administrators and moderators. They keep the world running, handle reports fairly, and are around in the community rather than only in a control panel.',
    },
    {
      title: 'Player Support',
      icon: 'LifeBuoy',
      body: 'Our customer support team is here to help with anything that stops you from enjoying the server — a lost claim, a broken mechanic, a question about the rules or a report that needs a human. Reach out and we will help you sort it out.',
    },
  ],
}

// Leadership & team.
//
// The Discord user IDs below come from the Dopamine SMP leadership and are the
// source of truth for every profile link — never swap them for a username.
// Discord only exposes display names and avatars through its API, so `name` is
// an editable placeholder: replace it (and `avatar`) when a member shares one.
// Never guess a username, real name or profile picture.

export type TeamMember = {
  id: string
  /** Editable placeholder display name. */
  name: string
  role: string
  roleIcon: string
  description: string
  discordId: string
  discordUrl: string
  /** Palette for the Minecraft-themed placeholder head. */
  avatar: { skin: string; shade: string; hair: string }
}

export const team: {
  eyebrow: string
  subtitle: string
  note: string
  members: TeamMember[]
  discord: { title: string; description: string; inviteUrl: string }
} = {
  eyebrow: 'Leadership & team',
  subtitle: 'The people behind the server, building the community and making every adventure possible.',
  note: 'Discord names and avatars appear once each member makes them public. Until then every card uses a Minecraft placeholder — no usernames or photos are invented.',
  members: [
    {
      id: 'owner',
      name: 'Owner',
      role: 'Owner',
      roleIcon: 'Crown',
      description: 'Sets the direction of Dopamine SMP and keeps every part of the server running.',
      discordId: '1563196258062041150',
      discordUrl: 'https://discord.com/users/1563196258062041150',
      avatar: { skin: '#e8b78f', shade: '#c9946d', hair: '#2a1c46' },
    },
    {
      id: 'co-owner-1',
      name: 'Co-Owner 1',
      role: 'Co-Owner',
      roleIcon: 'Swords',
      description: 'Shares leadership of the server, from world decisions to the day-to-day running of the community.',
      discordId: '1532778635570974884',
      discordUrl: 'https://discord.com/users/1532778635570974884',
      avatar: { skin: '#d9a273', shade: '#b9825b', hair: '#5b2a86' },
    },
    {
      id: 'co-owner-2',
      name: 'Co-Owner 2',
      role: 'Co-Owner',
      roleIcon: 'Swords',
      description: 'Works alongside the owner on staff, events and the long-term direction of Dopamine SMP.',
      discordId: '1564938714503716884',
      discordUrl: 'https://discord.com/users/1564938714503716884',
      avatar: { skin: '#f0c9a6', shade: '#d3a683', hair: '#1f2a52' },
    },
    {
      id: 'associated',
      name: 'Associated Team Member',
      role: 'Associated Team Member',
      roleIcon: 'Users',
      description: 'Works with the leadership team on projects that support the server and its players.',
      discordId: '1561832686052704278',
      discordUrl: 'https://discord.com/users/1561832686052704278',
      avatar: { skin: '#c98f6a', shade: '#a97454', hair: '#3b1f2e' },
    },
    {
      id: 'team-partner',
      name: 'Minecraft Team Partner',
      role: 'Minecraft Team Partner',
      roleIcon: 'Gamepad2',
      description: 'Represents our Minecraft team partnership and helps build bridges with other communities.',
      discordId: '1312794853553471520',
      discordUrl: 'https://discord.com/users/1312794853553471520',
      avatar: { skin: '#e3b590', shade: '#c29572', hair: '#2d3f2a' },
    },
  ],
  discord: {
    title: 'Join our Discord community',
    description:
      'Announcements, events, looking-for-group and player support all happen in our Discord. Come say hello before you spawn in.',
    // Paste the official server invite here to activate the community button.
    inviteUrl: '',
  },
}

export const support = {
  team: 'Zamla.exe',
  /** Both inboxes are official; the first one is used for the one-click mailto. */
  emails: ['creepermr375@gmail.com', 'dopaminesmp@gmail.com'],
  role: 'Official Dopamine SMP support team',
  heading: 'Help is one message away',
  description:
    'Stuck somewhere, lost a claim, or found something that needs a moderator? Email either support inbox and describe what happened. The more detail you include, the faster it can be fixed.',
  responseNote: 'Your message opens in your own email app — nothing is sent to us until you press send.',
  helpItems: [
    'Connection problems and join errors',
    'Claims, builds and economy questions',
    'Reports about player behaviour',
    'Questions about the server rules',
  ],
}

export const footer = {
  description:
    'Dopamine SMP is a Minecraft survival community built around adventure, creativity, survival and friendship.',
  disclaimer:
    'Dopamine SMP is an independent Minecraft community and is not affiliated with, endorsed by or associated with Mojang Studios or Microsoft. Minecraft is a trademark of Mojang Synergies AB.',
}
