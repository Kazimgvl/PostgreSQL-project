const readline = require("readline/promises");
const { stdin: input, stdout: output } = require("process");
const pool = require("./db");

const rl = readline.createInterface({
  input,
  output,
});

async function addStudent() {
  const name = await rl.question("Öğrenci adı: ");
  const department = await rl.question("Bölüm: ");
  const ageInput = await rl.question("Yaş: ");

  const age = Number(ageInput);

  if (!name.trim() || !department.trim()) {
    console.log("Ad ve bölüm boş bırakılamaz.");
    return;
  }

  if (!Number.isInteger(age) || age <= 0) {
    console.log("Yaş pozitif bir tam sayı olmalıdır.");
    return;
  }

  const query = `
    INSERT INTO students (name, department, age)
    VALUES ($1, $2, $3)
    RETURNING *
  `;

  const values = [name.trim(), department.trim(), age];

  const result = await pool.query(query, values);

  console.log("Öğrenci eklendi:");
  console.table(result.rows);
}

async function listStudents() {
  const query = `
    SELECT id, name, department, age, created_at
    FROM students
    ORDER BY id
  `;

  const result = await pool.query(query);

  if (result.rows.length === 0) {
    console.log("Kayıtlı öğrenci bulunamadı.");
    return;
  }

  console.table(result.rows);
}

async function updateStudent() {
  const idInput = await rl.question("Güncellenecek öğrenci ID: ");
  const department = await rl.question("Yeni bölüm: ");

  const id = Number(idInput);

  if (!Number.isInteger(id) || id <= 0) {
    console.log("Geçerli bir ID girilmelidir.");
    return;
  }

  if (!department.trim()) {
    console.log("Bölüm boş bırakılamaz.");
    return;
  }

  const query = `
    UPDATE students
    SET department = $1
    WHERE id = $2
    RETURNING *
  `;

  const values = [department.trim(), id];

  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    console.log("Öğrenci bulunamadı.");
    return;
  }

  console.log("Öğrenci güncellendi:");
  console.table(result.rows);
}

async function deleteStudent() {
  const idInput = await rl.question("Silinecek öğrenci ID: ");
  const id = Number(idInput);

  if (!Number.isInteger(id) || id <= 0) {
    console.log("Geçerli bir ID girilmelidir.");
    return;
  }

  const query = `
    DELETE FROM students
    WHERE id = $1
    RETURNING *
  `;

  const result = await pool.query(query, [id]);

  if (result.rows.length === 0) {
    console.log("Öğrenci bulunamadı.");
    return;
  }

  console.log("Öğrenci silindi:");
  console.table(result.rows);
}

async function showMenu() {
  console.log(`
=============================
  ÖĞRENCİ YÖNETİM SİSTEMİ
=============================
1 - Öğrenci ekle
2 - Öğrencileri listele
3 - Öğrenci güncelle
4 - Öğrenci sil
0 - Çıkış
`);
}

async function main() {
  try {
    let running = true;

    while (running) {
      await showMenu();

      const choice = await rl.question("Seçiminiz: ");

      switch (choice) {
        case "1":
          await addStudent();
          break;

        case "2":
          await listStudents();
          break;

        case "3":
          await updateStudent();
          break;

        case "4":
          await deleteStudent();
          break;

        case "0":
          running = false;
          console.log("Program kapatılıyor.");
          break;

        default:
          console.log("Geçersiz seçim yaptınız.");
      }
    }
  } catch (error) {
    console.error("Uygulama hatası:", error.message);
  } finally {
    rl.close();
    await pool.end();
  }
}

main();