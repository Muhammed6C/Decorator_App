<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/Database/DatabaseConnection.php';

use App\Database\DatabaseConnection;

$connection = DatabaseConnection::getInstance()->getConnection();
$studentsTableExists = $connection
    ->query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'students'")
    ->fetchColumn();

if ($studentsTableExists !== false) {
    $studentColumns = $connection->query('PRAGMA table_info(students)')->fetchAll(\PDO::FETCH_COLUMN, 1);
    if (!in_array('matricule', $studentColumns, true)) {
        $connection->exec('ALTER TABLE students ADD COLUMN matricule TEXT');
    }

    $connection->exec(
        "UPDATE students
         SET matricule = CASE id
             WHEN 1 THEN 'MAT-2024-089'
             WHEN 2 THEN 'MAT-2024-104'
             WHEN 3 THEN 'MAT-2024-127'
             WHEN 4 THEN 'MAT-2024-153'
             ELSE 'MAT-' ||
                 COALESCE(
                     (SELECT CAST(annee AS TEXT) FROM promotions WHERE promotions.id = students.promotion_id),
                     '0000'
                 ) || '-' || printf('%03d', id)
         END
         WHERE matricule IS NULL OR TRIM(matricule) = ''"
    );
}

$schemaPath = __DIR__ . '/schema.sql';
$schema = file_get_contents($schemaPath);

if ($schema === false) {
    throw new RuntimeException(sprintf('Impossible de lire le schéma de la base de données : %s', $schemaPath));
}

$connection->exec($schema);

echo "SQLite database initialized with the demo students, courses, and grades.\n";
