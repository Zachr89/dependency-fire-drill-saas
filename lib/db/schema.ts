import { pgTable, text, timestamp, integer, boolean, jsonb, varchar, serial, index } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  githubId: integer('github_id').notNull().unique(),
  username: varchar('username', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  avatarUrl: text('avatar_url'),
  installationId: integer('installation_id'),
  isPremium: boolean('is_premium').default(false),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
  subscriptionStatus: varchar('subscription_status', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  githubIdIdx: index('github_id_idx').on(table.githubId),
}));

export const repositories = pgTable('repositories', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  githubRepoId: integer('github_repo_id').notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  isPrivate: boolean('is_private').default(false),
  defaultBranch: varchar('default_branch', { length: 100 }).default('main'),
  lastScanAt: timestamp('last_scan_at'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('user_id_idx').on(table.userId),
  githubRepoIdIdx: index('github_repo_id_idx').on(table.githubRepoId),
}));

export const scans = pgTable('scans', {
  id: serial('id').primaryKey(),
  repositoryId: integer('repository_id').references(() => repositories.id),
  commitSha: varchar('commit_sha', { length: 40 }).notNull(),
  branch: varchar('branch', { length: 100 }),
  totalDependencies: integer('total_dependencies').default(0),
  criticalRisk: integer('critical_risk').default(0),
  highRisk: integer('high_risk').default(0),
  mediumRisk: integer('medium_risk').default(0),
  lowRisk: integer('low_risk').default(0),
  graphData: jsonb('graph_data'),
  rawResults: jsonb('raw_results'),
  triggeredBy: varchar('triggered_by', { length: 50 }), // 'manual', 'webhook', 'cron'
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  repoIdIdx: index('repo_id_idx').on(table.repositoryId),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

export const vulnerabilities = pgTable('vulnerabilities', {
  id: serial('id').primaryKey(),
  scanId: integer('scan_id').references(() => scans.id),
  packageName: varchar('package_name', { length: 255 }).notNull(),
  version: varchar('version', { length: 100 }),
  riskLevel: varchar('risk_level', { length: 50 }), // 'critical', 'high', 'medium', 'low'
  riskType: varchar('risk_type', { length: 100 }), // 'filesystem', 'network', 'eval', 'native'
  description: text('description'),
  blastRadius: integer('blast_radius'), // Number of dependent packages
  createdAt: timestamp('created_at').defaultNow(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  type: varchar('type', { length: 50 }).notNull(), // 'slack', 'discord', 'webhook'
  config: jsonb('config'), // Webhook URL, channel name, etc.
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});
