'use strict';

/** @param {import('knex').Knex} knex */
exports.up = async (knex) => {
  await knex.schema.createTable('login_attempts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('email', 255).notNullable(); // Bisa berupa email tidak valid
    table.string('ip_address', 45).notNullable();
    table.boolean('success').notNullable().defaultTo(false);
    table.string('failure_reason', 100).nullable();
    table.string('user_agent', 500).nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    // Composite index untuk query rate limiting
    table.index(['ip_address', 'created_at'], 'idx_login_attempts_ip_time');
    table.index(['email', 'created_at'], 'idx_login_attempts_email_time');
  });
};

/** @param {import('knex').Knex} knex */
exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('login_attempts');
};
