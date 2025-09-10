export function up(knex) {
  return knex.schema
    .createTable('users', table => {
      table.increments('id').primary();
      table.string('username').notNullable().unique();
      table.string('password').notNullable();
      table.enum('role', ['driver', 'admin']).notNullable();
      table.timestamps(true, true);
    })
    .createTable('buses', table => {
      table.increments('id').primary();
      table.string('plate_number').notNullable().unique();
      table.string('route_name').notNullable();
      table.string('driver_name');
      table.integer('driver_id').references('id').inTable('users');
      table.timestamps(true, true);
    })
    .createTable('locations', table => {
      table.increments('id').primary();
      table.integer('bus_id').notNullable().references('id').inTable('buses');
      table.decimal('lat', 10, 8).notNullable();
      table.decimal('lng', 11, 8).notNullable();
      table.timestamp('timestamp').defaultTo(knex.fn.now());
      table.timestamps(true, true);
    });
}

export function down(knex) {
  return knex.schema
    .dropTableIfExists('locations')
    .dropTableIfExists('buses')
    .dropTableIfExists('users');
}

