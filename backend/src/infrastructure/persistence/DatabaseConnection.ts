import Database from 'better-sqlite3';

export class DatabaseConnection {
  constructor(private readonly dbPath: string) {}

  open(readonly = true): Database.Database {
    return new Database(this.dbPath, { readonly });
  }
}
