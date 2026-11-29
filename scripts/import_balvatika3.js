import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "2601,2601,ROOHI,,Balvatika-3,MARS,sheoranrakesh1991@gmail.com,9817676822,,,Female,2022-09-01,GEN,,,,2026-01-04,,17,104,Shivalik,,,,Kanhra,,Rakesh,,,,Kavita,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2602,2602,Ovin,Bhambhu,Balvatika-3,MARS,nisha1999punia@gmail.com,9306700598,,,Male,2023-06-16,GEN,,Hindu,,2026-08-01,2026-08-14,17,101,Arawali,,,,Nimar Badesra,,Shakti,,,,Nisha,,,,8200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2603,2603,Kiyansh,Chahal,Balvatika-3,MARS,kunalchahal002@gmail.com,9350241959,,,Male,2021-09-29,GEN,,Hindu,,2026-08-01,2026-08-14,17,108,Nilgiri,,,,Nimar Badesra,,KULDEEP KUMAR,,,,RITU KUMARI,,,,6500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2604,2604,Yansh Yadav,,Balvatika-3,MARS,sksunil15400@gmail.com,9728858041,,,Male,2022-11-27,BC- B,,,,2026-01-04,,14,95,Shivalik,,,,Nihalgarh,,Sunil Yadav,,,,Nitika,,,,8200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2605,2605,Devaansh,,Balvatika-3,MARS,ytanwar760@gmail.com,9306657152,,,Male,2021-10-18,GEN,,,,2026-01-04,,18,110,Shivalik,,,,Kheri,,Yogesh Kumar,9306657152,,Teacher,Preety Kumari,,,Teacher,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2606,2606,Puneet,,Balvatika-3,MARS,,9518430561,,,Male,2022-11-20,GEN,,,,2026-01-04,,13,99.98,Nilgiri,,,,Berla,,Sumit,,,,Reena,,,,1500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2607,2607,Ishu,,Balvatika-3,VENUS,Surekhapilania98@gmail.com,9812874437,,,Female,2023-05-13,GEN,,,,2026-01-04,,13,88,Arawali,,,,Nimar Badesra,,Naveen Kumar,,,,Surekha,,,,8200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2608,2608,Nayra,,Balvatika-3,MARS,,9467002404,,,Female,2023-03-14,GEN,,,,2026-01-04,,13,97,Himalaya,,,,Khubi Dhani,,Kanwar Lal,,,,Darshna,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2609,2609,Himanshu Kumar,,Balvatika-3,MARS,meersingh.ms70@gmail.com,9466135139,,,Male,2022-09-21,GEN,,,,2026-01-04,,13,93,Himalaya,,,,Berla,,Meer Singh,,,,Madhu Kumari,,,,1000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2610,2610,Devank,,Balvatika-3,MARS,bhambhumanju18@gmail.com,7056059927,,,Male,2022-09-13,GEN,,,,2026-01-04,,18,105,Shivalik,,,,Nimar Badessa,,Krishan Kumar,,,,Usha Kumari,,,,7000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2611,2611,Naksh,,Balvatika-3,MARS,,9467002404,,,Male,2023-03-14,GEN,,,,2026-01-04,,12,94,Himalaya,,,,Khubi Dhani,,Kanwar Lal,,,,Darshna,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2612,2612,Ditya Singh,,Balvatika-3,VENUS,,9050865854,,,Female,2023-09-01,GEN,,,,2026-01-04,,13,85,Himalaya,,,,Berla,,Satyander Kumar,,,,Anju Kumari,,,,1500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2613,2613,Saanvi,,Balvatika-3,VENUS,sumitdagroli@gmail.com,8708084482,,,Female,2022-06-08,STSC,,,,2026-01-04,,16,102,Arawali,,,,Dagroli,,Sumit Kumar,,,,Ballu,,,,1000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2614,2614,MANVIKA,,Balvatika-3,MARS,,8930649800,,,Female,2023-03-22,GEN,,,,2026-01-04,,15,98,Shivalik,,,,DAGROLI,,Amit,,,,JYOTI,,,,8200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2615,2615,Anshika,,Balvatika-3,MARS,pradeepdara1291@gmail.com,8930074398,,,Female,2023-05-18,GEN,,,,2026-09-05,2026-09-05,17,90,,,,,,,Pardeep Kumar,,,,Seema,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2616,2616,Rishu,,Balvatika-3,MARS,ankushkadyan88@gmail.com,,,,Female,2022-01-25,GEN,,,,2026-09-05,2026-09-05,18,102,,,,,,,Ankush,,,,Monika,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2617,2617,AKSHITA,,Balvatika-3,VENUS,anoop.sheoran92@gmail.com,9728608458,,,Female,2023-05-23,GEN,,,,2026-01-04,,16,108,Nilgiri,,,,HANSAWAS KHURD.,,ANOOP SINGH,,,,PINKI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2618,2618,NANCY,,Balvatika-3,VENUS,SunilKumar784082@gmail.com,8059476349,,,Female,2021-01-29,STSC,,,,2026-01-04,,15,107,Himalaya,,,,DAGROLI,,SUNIL KUMAR,,,,POONAM,,,,2700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2619,2619,DEVANSHI KALIRAWANA,,Balvatika-3,VENUS,priyankakaliravana64@gmail.com,9588315311,,,Female,2022-12-02,GEN,,,,2026-01-04,,12,93,Arawali,,,,DAGROLI,,Deepak Kaliravana,,,,Priyanka Kumari,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2620,2620,BHAVY,,Balvatika-3,VENUS,sangwankiran82@gmail.com,9728671445,,,Male,2022-03-25,GEN,,,,2026-01-04,,17,106,Shivalik,,,,CHANDWAS,,SONU,,,,KIRAN,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2621,2621,YUVI,,Balvatika-3,VENUS,Slamba339@gmail.com,8930377824,,,Female,2022-07-11,GEN,,,,2026-01-04,,16,100,Arawali,,,,RAMBASS,,SANDEEP,,,,MAMTA,,,,10200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2622,2622,VANSH,,Balvatika-3,VENUS,sunilbhardwaj14596@gmail.com,9991932215,,,Male,2022-09-14,GEN,,,,2026-01-04,,12,93,Himalaya,,,,H. KHURD,,SUNIL,,,,MEENU,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2623,2623,PRACHI,,Balvatika-3,VENUS,Soniasheoran5466@gmail.com,9671749551,,,Female,2022-12-01,GEN,,,,2026-01-04,,13,92,Shivalik,,,,MANDHI HARIYA,,NAVEEN,,,,MANJEET KUMARI,,,,10200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2624,2624,KUNAL SAWAN,,Balvatika-3,VENUS,amitsawan604@gmail.com,7412030293,,,Male,2022-10-15,STSC,,,,2026-01-04,,14,98,Shivalik,,,,DAGROLI,,AMIT KUMAR,,,,PARMILA,,,,6000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2625,2625,ANSHIKA THOLIA,,Balvatika-3,VENUS,vipinkumar37461@gmail.com,7419210733,,,Female,2022-12-23,GEN,,,,2026-01-04,,13,94,Himalaya,84,76,,BERLA,,SURESH,,,,KAMLESH,,,,7000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2626,2626,ISHA,,Balvatika-3,VENUS,Sanjayk6400@gmail.com,8607004376,,,Female,2023-07-27,GEN,,,,2026-01-04,,11,90,Himalaya,,,,BADESRA,,SANJAY KUMAR,,,,SONAM,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2627,2627,Gaurav,,Balvatika-3,VENUS,vijenderkumar9812490116@gmail.com,9812490116,,,Male,2022-10-07,BC-A,,,,2026-01-04,,14,100,Arawali,82,72,,BERLA,,VIJENDER SINGH,,,,MINAKESHI,,,,9100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2628,2628,NIDHI,,Balvatika-3,VENUS,ritubhambhu611@gmail.com,9518463196,,,Female,2023-10-11,GEN,,,,2026-01-04,,11,89.99,Nilgiri,,,,NIMAR BADESRA,,SANDEEP KUMAR,,,,SANTOSHI,,,,6000,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
      .replace(/@gmail$/, "@gmail.com")
      .replace(/@gma\.com$/, "@gmail.com")
      .replace(/@gmai\.com$/, "@gmail.com")
      .replace(/@gamil\.com$/, "@gmail.com")
      .replace(/@gmail\.cm$/, "@gmail.com");

    const student = {
      admissionNo: admNo,
      rollNo,
      name: fullName,
      className: "Balvatika-3",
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

  console.log(`Validated ${parsedStudents.length} students for Balvatika-3 (Mars & Venus).`);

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

  const marsCount = await Student.countDocuments({ className: "Balvatika-3", section: "Mars", active: true });
  const venusCount = await Student.countDocuments({ className: "Balvatika-3", section: "Venus", active: true });
  const totalBv3 = await Student.countDocuments({ className: "Balvatika-3", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Balvatika-3 Mars: ${marsCount}, Venus: ${venusCount}, Total Balvatika-3: ${totalBv3}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-balvatika3-students",
    target: "Balvatika-3 (Mars & Venus)",
    details: `Imported ${parsedStudents.length} students into Balvatika-3 (Mars: ${marsCount}, Venus: ${venusCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Balvatika-3 Students");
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
  await wb.xlsx.writeFile(path.join(exportDir, "Balvatika_3_Mars_Venus_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
