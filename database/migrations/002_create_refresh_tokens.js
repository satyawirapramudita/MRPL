'use strict';

/** @param {import('knex').Knex} knex */
exports.up = async (knex) => {
  await knex.schema.createTable('refresh_tokens', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('admin_user_id').notNullable()
      .references('id').inTable('admin_users').onDelete('CASCADE');
    table.string('token_hash', 64).notNullable().unique(); // SHA-256 hex = 64 chars
    table.timestamp('expires_at').notNullable();
    table.timestamp('revoked_at').nullable();
    table.string('ip_address', 45).nullable();   // IPv6 max 45 chars
    table.string('user_agent', 500).nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.index(['token_hash'], 'idx_refresh_tokens_hash');
    table.index(['admin_user_id'], 'idx_refresh_tokens_user');
    table.index(['expires_at'], 'idx_refresh_tokens_expires');
  });
};

/** @param {import('knex').Knex} knex */
exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('refresh_tokens');
};
