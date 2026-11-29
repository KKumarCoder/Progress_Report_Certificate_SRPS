import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "823,823,Jianshu,,Balvatika_1,MARS,shilpasi.g@1491gmail.com,9350400820,,,Male,2020-06-09,GEN,,,,2026-01-04,,21,115,Himalaya,34,15,,Dagroli,,Sanjeev Kumar,,,,Shilpa,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "825,825,Anshu,,Balvatika_1,VENUS,,9991083550,,,Male,2020-03-02,GEN,,,,2026-01-04,,21,119,Arawali,31,18,,Dhani Khubiram,,Pradeep Kumar,,,,Seema,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "828,828,Prince,,Balvatika_1,MARS,,9728488198,,,Male,2020-07-20,GEN,,,,2026-01-04,,19,117,Shivalik,,,,Pichopa,,Dhillu Ram,,,,Shalu,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "829,829,Dishaank,,Balvatika_1,MARS,monikamonika14353@gmail.com,9813232345,,,Male,2021-02-10,GEN,,,,2026-01-04,,19,114,Himalaya,54,42,,Pichopa K.,,Dinesh Kumar,,,,Monika,,,,8850,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "902,902,Dixi,,Balvatika_1,VENUS,nishaphogat3719@gma.com,8930793719,,,Female,2021-11-15,GEN,,Hindu,,2026-04-01,2026-08-14,16,104,Himalaya,,,,DEVRALA,,Dharmbir,,,,Nisha Kumari,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "903,903,Himanshu,,Balvatika_1,VENUS,sunderbadrai8681@gmail.com,9813121910,,,Male,2021-04-06,GEN,,,,,,17,109,Arawali,16,8,,Badrai,,SUNDER PAL,,,,REENA KUMARI,,,,4600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "904,904,Divya Sharma,,Balvatika_1,VENUS,sonukumar11101991@gmail.com,8398005117,,,Female,2021-06-04,GEN,,,,,,17,107,Shivalik,,,,Mandhi Hariya,,Sonu Kumar,,,,Ankita,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "905,905,Jayansh,,Balvatika_1,VENUS,kavita.sihag13@gmail.com,8295455299,,,Male,2021-11-20,GEN,,,,,,15,107,Nilgiri,68,57,,Rambass,,Jogender Singh,,,,Kavita,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "906,906,Shaurya,,Balvatika_1,VENUS,,9929806137,,,Male,2021-06-01,GEN,,,,,,21,117,Himalaya,63,52,,Nimar,,Sunil Kumar,,,,Ritu Rani,,,,9400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "907,907,Yash,,Balvatika_1,VENUS,deepaksheoran5465@gmail.com,9991886787,,,Male,2021-10-10,GEN,,,,,,18,104,Shivalik,82,72,,Kanhra,,Deepak Kumar,,,,Seema Devi,,,,7100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "908,908,Jiansh,,Balvatika_1,VENUS,,9306427774,,,Male,2021-05-30,GEN,,,,,,19,108,Nilgiri,21,17,,Kadma,,Pramjeet,,,,Birshana Kumari,,,,10500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "909,909,Divyanshi,,Balvatika_1,VENUS,,8684984046,,,Female,2021-01-19,GEN,,,,,,15,107,Shivalik,,,,Berla,,Pardeep Kumar,,,,Sarita,,,,7000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "910,910,Yuvanya,,Balvatika_1,VENUS,manishadalaldm7@gmail.com,8307731182,,,Female,2020-10-22,GEN,,,,,,22,113,Nilgiri,,,,Kanhra,,Deepak Kumar,,,,Manisha,,,,9250,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "911,911,Devansh,,Balvatika_1,VENUS,ak1144644@gmail.com,8053212534,,,Male,2021-01-19,GEN,,,,2026-01-04,,17,107,Himalaya,47,34,,Jhojhu kalan,,Anil Kumar,,,,Sangeeta,,,,7500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "912,912,Kartik,,Balvatika_1,VENUS,,9518122762,,,Male,2021-03-27,GEN,,,,,,21,119,Arawali,82,72,,Kanhra,,Vijender Singh,,,,Sarita Devi,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "913,913,Vashu Dev,,Balvatika_1,VENUS,,8814003062,,,Male,2020-04-04,BC- B,,,,2026-01-04,,22,115,Himalaya,62,51,,Nihalgarh,,Arun Kumar Yadav,,,,Monika Yadav,,,,6650,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "914,914,Janvi Kalirawana,,Balvatika_1,VENUS,rkkd2222@gmail.com,7834992222,,,Female,2021-03-09,GEN,,,,2026-01-04,,18,110,Shivalik,34,15,,Dagroli,,Rajesh Kumar,,,,Renu Kumari,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "915,915,Preet,,Balvatika_1,VENUS,divyapuniya025@gamil.com,8708357393,,,Female,2021-03-01,STSC,,,,2026-01-04,,16,102,Arawali,81,70,,Naurangabass Rajputan,,Ashvini Kumar,,,,Divya Punia,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "916,916,Yash,,Balvatika_1,VENUS,ginusharma1999@gmail.com,9817011430,,,Male,2019-09-06,GEN,,,,2026-01-04,,30,124,Shivalik,,,,N. Badesra,,Pawan Sharma,,,,Seema,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "917,917,Priyanshu,,Balvatika_1,VENUS,sapnafogat46@gmail.com,8571852649,,,Male,2019-10-27,GEN,,,,2026-01-04,,23,121,Arawali,17,9,,Berla,,Sandeep Kumar,,,,Sapna,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "918,918,Avi,,Balvatika_1,MARS,monusheela288@gmail.com,9518497608,,,Female,2020-12-07,STSC,,,,2026-09-12,,,,Himalaya,,,,Dagroli,,Monu Kumar,,,,Mukesh,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "919,919,Aayush,,Balvatika_1,MARS,deepakkalirawna@gmail.com,9812997199,,,Male,2021-08-28,GEN,,,,2026-01-04,,17,105,Arawali,,,,Dagroli,,Deepak,,,,Pooja,,,,7700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "920,920,Himans,,Balvatika_1,MARS,Jsheoran729@gmail.com,9350039352,,,Male,2021-07-12,GEN,,,,,,18,112,Himalaya,33,11,,Berla,,Jitender,,,,Prerana,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "921,921,Divya,,Balvatika_1,MARS,,7027298070,,,Female,2020-11-24,GEN,,,,2026-01-04,,18,112,Nilgiri,,,,Badrai,,Sandeep,,,,Suman Kumari,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "922,922,Vamika,,Balvatika_1,MARS,kvn275961@gmail.com,9680149373,,,Female,2021-03-20,GEN,,,,2026-01-04,,17,109,Arawali,34,15,,Dagroli,,Anil Kumar,,,,Kanchan,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "923,923,LAKSH,,Balvatika_1,MARS,SUBHAMSONI2016@gmail.com,8930095659,,,Male,2021-09-24,BC-A,,,,2026-01-04,,18,112,Himalaya,49,36,,Kadma,,Subham,,,,Devki,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "924,924,Nivaan Vijarniya,,Balvatika_1,MARS,ksvijarniga@gmail.com,8814906181,,,Male,2021-09-12,GEN,,,,2026-01-04,,16,104,Nilgiri,33,11,,Dhani Khubiram,,Kashmir,,,,Sudesh,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "925,925,Nishu,,Balvatika_1,MARS,naveenmaliknaveenmalik872@gmail.com,9812874437,,,Female,2020-12-13,GEN,,,,2026-01-04,,15,107,Shivalik,63,52,,N. Badesra,,Naveen Kumar,,,,Surekha,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "926,926,Yashika Dhindhawal,,Balvatika_1,MARS,,9813979766,,,Female,2020-08-27,,,,,2026-01-04,,21,123,Nilgiri,,,,Badrai,,Pawan,,,,Manisha,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "927,927,Chirag,,Balvatika_1,MARS,ajitmukesh9@gmail.com,9500940054,,,Male,2020-12-23,GEN,,,,2026-01-04,,22,115,Arawali,49,36,,Kadma,,Ajit Kumar,,,,Mukesh,,,,8850,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "928,928,Vanshika Sheoran,,Balvatika_1,MARS,jakhar10081991@gmail.com,7027983484,,,Female,2021-08-03,GEN,,,,2026-01-04,,16,107,Arawali,35,22,,Berla,,Bhupender,,,,Priyanka,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "929,929,Himani,,Balvatika_1,MARS,viren792@gmail.com,7419080840,,,Female,2021-09-03,GEN,,,,2026-01-04,,15,107,Shivalik,34,15,,Dagroli,,Virender,,,,Shiwani,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "930,930,Deepanshu,,Balvatika_1,MARS,sombersangwan6071@gmail.com,9050751104,,,Male,2020-07-05,GEN,,,,2026-01-04,,20,115,Shivalik,,,,Pichopa,,Somvir,,,,Purnema,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "932,932,Dimpal,,Balvatika_1,MARS,kusumsoni7373@gmail.com,9817603103,,,Female,2021-02-24,BC-A,,,,2026-01-04,,17,108,Nilgiri,49,36,,Kadma,,Sashikant,,,,Kusum,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "933,933,Gautam Sheoran,,Balvatika_1,MARS,mintusheoran702@gmail.com,7027509818,,,Male,2021-03-11,GEN,,,,2026-01-04,,17,115,Nilgiri,33,11,,Berla,,Rajbir,,,,Sunita Kumari,,,,6650,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2636,2636,Nitin Thalor,,Balvatika_1,MARS,sanjeetakalher09@gmail.com,8930445798,,,Male,2020-11-16,GEN,,,,2026-01-04,,18,110,Nilgiri,49,36,,Kadma,,Dinesh Kumar,,,,Sanjeeta,,,,5200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2637,2637,DRISHTI,,Balvatika_1,MARS,jogendersangwan1983@gmail.com,8684881878,,,Female,2021-09-05,GEN,,,,,2026-09-01,17,105,Nilgiri,,,,DHOKI,,Sandeep Kumar,,,,Suman,,,,8200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2638,2638,Dev Khanna,,Balvatika_1,VENUS,vikramkhanna741@gmail.com,9050380857,,,Male,2020-03-30,STSC,,,,2026-01-04,,21,114,Himalaya,,,,Rudrol,,Vikarm,,,,Annu Kumari,,,,1500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2639,2639,Himanshi,,Balvatika_1,VENUS,,9671592299,,,Female,2021-07-12,GEN,,,,,,16,102,Himalaya,,,,Dagroli,,Sunil Kumar,,,,Sushil Kumari,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
];

const headerCols = [
  "Adm No", "Roll No", "First Name", "Last Name", "Class", "Section", "Email", "Mobile",
  "Aadhar Number", "PEN Number", "Gender", "DOB", "Caste", "Category", "Religion", "Blood Group",
  "Admission Date", "Measurement Date", "Weight", "Height", "House", "Route List", "Pickup Point",
  "Hostel", "Address", "Room No", "Father Name", "Father Phone", "Father Email", "Father Occupation",
  "Mother Name", "Mother Phone", "Mother Email", "Mother Occupation", "Discount Amt",
  "Bank Account No", "Bank Account Holder", "Bank IFSC", "Bank Name", "Aadhaar (Doc)",
  "Birth Cert (Doc)", "Bank Passbook (Doc)", "SSSMID (Doc)", "Marksheet (Doc)",
  "Transfer Certificate (TC)", "Other Documents", "RTE Status", "RTE App No"
];

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

async function main() {
  const parsedStudents = [];

  for (let i = 0; i < rawRows.length; i++) {
    const cols = parseCsvLine(rawRows[i]);
    const rowObj = {};
    headerCols.forEach((h, idx) => {
      rowObj[h] = cols[idx] ?? "";
    });

    const admNo = rowObj["Adm No"];
    const rollNo = rowObj["Roll No"] || admNo;
    const firstName = rowObj["First Name"];
    const lastName = rowObj["Last Name"];
    const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

    let section = (rowObj["Section"] || "").toUpperCase();
    if (section === "MARS") section = "Mars";
    else if (section === "VENUS") section = "Venus";

    let house = rowObj["House"] || "";
    if (house.toLowerCase() === "arawali") house = "Aravali";

    const dob = rowObj["DOB"] || "";
    let admissionDate = rowObj["Admission Date"] || "";
    if (/^00\d{2}-/.test(admissionDate)) {
      admissionDate = "20" + admissionDate.slice(2);
    }

    let category = (rowObj["Category"] || rowObj["Caste"] || "General").trim();
    if (category === "GEN") category = "General";
    else if (category === "STSC" || category === "SC") category = "SC";
    else if (category === "BC-A" || category === "BC-B" || category === "BC- B" || category === "OBC") category = "OBC";

    const address = (rowObj["Address"] || "").trim();
    let email = (rowObj["Email"] || rowObj["Father Email"] || "").toLowerCase().trim();
    email = email
      .replace(/@gma\.com$/, "@gmail.com")
      .replace(/@gmai\.com$/, "@gmail.com")
      .replace(/@gamil\.com$/, "@gmail.com")
      .replace(/@gmail\.cm$/, "@gmail.com");

    const student = {
      admissionNo: admNo,
      rollNo,
      name: fullName,
      className: "Balvatika-1",
      section,
      house,
      gender: rowObj["Gender"] || "",
      category,
      motherName: rowObj["Mother Name"] || "",
      fatherName: rowObj["Father Name"] || "",
      dob,
      address,
      mobile: rowObj["Mobile"] || "",
      email,
      admissionDate,
      active: true,
    };

    const errs = validateStudent(student);
    if (student.email && !/^[^\s@]{1,100}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(student.email)) {
      errs.push("Invalid email: " + student.email);
    }
    if (errs.length > 0) {
      console.error(`Validation error on row ${i + 1} (${admNo} - ${fullName}):`, errs);
      process.exit(1);
    }
    parsedStudents.push(student);
  }

  console.log(`Validated ${parsedStudents.length} students for Balvatika-1 (Mars & Venus).`);

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found in environment.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  let insertedCount = 0;
  let updatedCount = 0;

  for (const stu of parsedStudents) {
    const existing = await Student.findOne({ admissionNo: stu.admissionNo });
    if (existing) {
      await Student.updateOne({ admissionNo: stu.admissionNo }, { $set: stu });
      updatedCount++;
    } else {
      await Student.create(stu);
      insertedCount++;
    }
  }

  console.log(`Import finished: ${insertedCount} inserted, ${updatedCount} updated.`);

  const marsCount = await Student.countDocuments({ className: "Balvatika-1", section: "Mars", active: true });
  const venusCount = await Student.countDocuments({ className: "Balvatika-1", section: "Venus", active: true });
  const totalBv1 = await Student.countDocuments({ className: "Balvatika-1", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Balvatika-1 Mars: ${marsCount}, Venus: ${venusCount}, Total Balvatika-1: ${totalBv1}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-balvatika1-students",
    target: "Balvatika-1 (Mars & Venus)",
    details: `Imported ${parsedStudents.length} students into Balvatika-1 (Mars: ${marsCount}, Venus: ${venusCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Balvatika-1 Students");
  ws.columns = [
    { header: "Admission No", key: "admissionNo", width: 15 },
    { header: "Roll No", key: "rollNo", width: 12 },
    { header: "Student Name", key: "name", width: 24 },
    { header: "Class", key: "className", width: 14 },
    { header: "Section", key: "section", width: 12 },
    { header: "Gender", key: "gender", width: 12 },
    { header: "DOB", key: "dob", width: 14 },
    { header: "House", key: "house", width: 15 },
    { header: "Category", key: "category", width: 14 },
    { header: "Father Name", key: "fatherName", width: 24 },
    { header: "Mother Name", key: "motherName", width: 24 },
    { header: "Mobile", key: "mobile", width: 16 },
    { header: "Email", key: "email", width: 28 },
    { header: "Address", key: "address", width: 25 },
    { header: "Admission Date", key: "admissionDate", width: 16 },
  ];
  parsedStudents.forEach((stu) => ws.addRow(stu));

  const exportDir = path.resolve("./server/uploads");
  if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });
  await wb.xlsx.writeFile(path.join(exportDir, "Balvatika_1_Mars_Venus_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
