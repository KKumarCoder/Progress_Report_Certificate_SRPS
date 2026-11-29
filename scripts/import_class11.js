import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "178,178,ANSHIKA,,11 th,SCIENCE,rakesh.sheoran99054@gmail.com,9813899054,,,Female,2010-03-18,GEN,,,,2016-07-13,,42,155,Nilgiri,84,76,,BERLA,,Mr.RAKESH KUMAR,,,,Mrs.POONAM,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "181,181,RITIKA,,11 th,SCIENCE,kk19994315@gmail.com,9416583233,,,Female,2010-02-10,GEN,,,,2017-04-05,,42,160,Nilgiri,57,45,,M.HARIYA,,Mr.KULBIR SINGH,,,,Mrs.MANJU,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "183,183,NITIKA,,11 th,SCIENCE,,9812159343,,,Female,2010-03-30,GEN,,,,2018-04-23,,41,153,Arawali,40,27,,HANSAWAS KHURD,,Mr.PARDEEP KUMAR,,,,Mrs.RINKU,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "185,185,PURVANSHEE,,11 th,SCIENCE,,8930042050,,,Female,2010-07-17,GEN,,,,2016-07-18,,47,163,Arawali,31,18,,DAGROLI,,Mr.SOMBIR,,,,Mrs.MINAKSHI,,,,29500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "191,191,DIKSHA,,11 th,SCIENCE,,9813175018,,,Female,2011-01-12,GEN,,,,2016-05-25,,50,157,Nilgiri,33,11,,BERLA,,Mr.PAWAN KUMAR,,,,Mrs.REENA DEVI,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "192,192,TANUJ,,11 th,COMMERCE,kuldeepsarpanch55@gmail.com,9992075385,,,Male,2009-09-22,GEN,,,,2016-08-02,,44,163,Nilgiri,53,41,,KISKANDHA,,KULDEEP,,,,BABINA,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "194,194,CHIRAG,,11 th,SCIENCE,,,,,Male,2010-10-22,GEN,,Hindu,,2019-08-28,,,,Himalaya,,,,DAGROLI,,Mr.OMPRAKASH,,,,Mrs.ANITA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "196,196,HAPPY,,11 th,COMMERCE,ranvirsheoran9@gmail.com,9813032820,,,Male,2010-05-18,GEN,,,,2016-07-15,,,,Himalaya,33,11,,BERLA,,RANVIR SINGH,,,,SUSHILA DEVI,,,,28000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "197,197,PRINCE,,11 th,SCIENCE,,8683013303,,,Male,2010-08-13,GEN,,,,2016-07-25,,50,166,Himalaya,,,,NANDHA,,HARENDER,,,,SUNITA,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "200,200,PUNEET KUMAR,,11 th,COMMERCE,,9050042350,,,Male,2010-02-05,GEN,,,,2019-05-09,,54,173,Shivalik,16,8,,BADRAI,,PARVEEN KUMAR,,,,NEELAM,,,,80000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "202,202,KHUSHI,,11 th,SCIENCE,,9050741715,,,Female,2010-09-02,GEN,,,,2016-08-02,,52,159,Nilgiri,17,9,,BERLA,,ANIL KUMAR,,,,KAVITA DEVI,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "203,203,SUHANI,,11 th,SCIENCE,,8930528400,,,Female,2010-02-13,GEN,,,,2016-04-04,,40,153,Himalaya,,,,DAGROLI,,PARDEEP KUMAR,,,,SUMAN,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "311,311,BHAVESH,,11 th,SCIENCE,bhaveshsangwan047@gmail.com,9728841748,,,Male,2010-09-18,GEN,,,,2022-05-12,,48,178,Himalaya,54,42,,KUBJA NAGAR,,ANIL KUMAR,,,,MAMTA,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "317,317,RADHIKA,,11 th,ARTS,,9728115812,,,Female,2009-08-26,GEN,,,,2022-05-18,,46,166,Shivalik,19,13,,,,VIKASH,,,,USHA,,,,23500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "390,390,DIKSHIKA,,11 th,SCIENCE,sachindhillon468@gmail.com,8053054977,,,Female,2011-04-30,GEN,,,,2022-08-05,,53,152,Arawali,68,57,,RAMBASS,,SANJAY,,,,PINA,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "410,410,HIMANSHU KUMARI,,11 th,SCIENCE,,8708385013,,,Male,2011-03-16,GEN,,,,2022-09-23,,44,158,Nilgiri,84,76,,BERLA,,DEVENDER SINGH,,,,ANITA,,,,23500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "413,413,ANURAG,,11 th,SCIENCE,,,,,Male,2009-10-25,GEN,,,,2022-09-28,,,,Shivalik,,,,KISKANDHA,,SATENDER,,,,SUSHILA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "490,490,POOJA,,11 th,SCIENCE,,9813755385,,,Female,2010-02-14,GEN,,,,2023-05-29,,59,155,Shivalik,34,15,,DAGROLI,,Mr.AMIT KUMAR,,,,Mrs.NEETU,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "664,664,ANUJ,,11 th,SCIENCE,,9813990015,,,Male,2009-11-04,GEN,,,,2024-09-30,,80,172,Nilgiri,35,22,,BERLA,,PRAVEEN KUMAR,,,,BINDU,,,,25500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "866,866,IRWIN KUMAR,,11 th,SCIENCE,,,,,Male,2011-07-28,GEN,,,,2026-05-15,,,,Shivalik,,,,NIMAR BADESRA,,VIJAY KUMAR,,,,SHARMILA,,,,19500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "868,868,AADITYA SHARMA,,11 th,COMMERCE,kumarvipin35126@gmail.com,9671583197,,,Male,2009-10-09,GEN,,,,2026-05-20,,55,164,Shivalik,,,,BERLA,,VIPIN KUMAR,,,,KAVITA SHARMA,,,,30000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "869,869,PIYUSH SHARMA,,11 th,COMMERCE,,9991166976,,,Male,2010-07-08,GEN,,,,2026-05-26,2026-08-14,23,127,Shivalik,,,,BERLA,,AMIT KUMAR,,,,POOJA DEVI,,,,27500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "870,870,KUNAL TANWAR,,11 th,SCIENCE,st8053708796@gmail.com,8053708796,,,Male,2010-02-24,STSC,,,,2026-05-26,,51,169,,,,,BALALI,,Mr.SUNDER,,,,Mrs.HEMLATA,,,,24500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "879,879,SUDHANSHU,,11 th,COMMERCE,Sudhanshu.maan22@gmail.com,8708544919,,,Male,2009-09-04,GEN,,,,2026-07-01,,,,Nilgiri,63,52,,NANGAL,,PAWAN,,,,SUSHILA,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "882,882,ANMOLPREET SINGH,,11 th,SCIENCE,,,,,Male,2010-04-15,STSC,,,,2026-07-15,,,,Shivalik,,,,PUNJAB,,MAKHAN SINGH,,,,HARPREET KAUR,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "883,883,AMAN KUMAR,,11 th,COMMERCE,Arecarcarriers@gmail.com,9999906855,,,Male,2009-12-09,GEN,,,,2026-07-15,,,,Nilgiri,53,41,,KISKANDHA,,ANIL KUMAR,,,,PRIYANKA DEVI,,,,20350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "885,885,YOGESH,,11 th,ARTS,,9813142868,,,Male,2010-08-19,GEN,,Hindu,,2026-08-14,2026-08-14,,,Himalaya,68,57,,RAMBASS,,SURESH,,,,MUNESH,,,,20800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "251001,251001,DEEPAK,,11 th,ARTS,,8816806136,,,Male,2009-09-30,GEN,,,,,,81,178,Himalaya,,,,Dagroli,,LALIT,,,,POONAM,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "251002,251002,LOKESH,,11 th,ARTS,,7027097738,,,Male,2009-08-09,GEN,,Hindu,,2026-04-01,2026-08-14,62,170.22,Himalaya,,,,DAGROLI,,ANIL,,,,BABITA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261101,261101,SAKSHI,,11 th,SCIENCE,Mukeshsawan06@gmail.com,9728727694,,,Female,2010-07-01,STSC,,,,,,47,158,Himalaya,,,,DAGROLI,,MUKESH KUMAR,,,,POONAM,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261102,261102,SAWAN SINGH,,11 th,ARTS,,9728081989,,,Male,2007-12-08,GEN,,,,,,47,161,Nilgiri,40,27,,,,RAVINDER,,,,SUDESH,,,,28500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261105,261105,NAVEEN KUMAR,,11 th,ARTS,,8168037937,,,Male,2010-06-24,GEN,,,,,,,,Himalaya,82,72,,,,RAJESH,,,,SHEELA DEVI,,,,35200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261106,261106,ROHIT,,11 th,ARTS,,8397804033,,,Male,2011-01-26,GEN,,,,,,,,Arawali,,,,,,RAVINDER,,,,MEENA,,,,15500,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
    if (section === "SCIENCE") section = "Science";
    else if (section === "ARTS") section = "Arts";
    else if (section === "COMMERCE") section = "Commerce";

    let house = rowObj["House"] || "";
    if (house.toLowerCase() === "arawali") house = "Aravali";

    const dob = rowObj["DOB"] || "";
    let admissionDate = rowObj["Admission Date"] || "";
    if (admissionDate.startsWith("0026-")) {
      admissionDate = "2026-" + admissionDate.slice(5);
    }

    let category = (rowObj["Category"] || rowObj["Caste"] || "General").trim();
    if (category === "GEN") category = "General";
    else if (category === "STSC" || category === "SC") category = "SC";
    else if (category === "BC-A" || category === "BC-B" || category === "BC- B" || category === "OBC") category = "OBC";

    const address = (rowObj["Address"] || "").trim();
    let email = (rowObj["Email"] || rowObj["Father Email"] || "").toLowerCase().trim();
    email = email.replace(/@gmai\.com$/, "@gmail.com").replace(/@gamil\.com$/, "@gmail.com");

    const student = {
      admissionNo: admNo,
      rollNo,
      name: fullName,
      className: "11",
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

  console.log(`Validated ${parsedStudents.length} students for Class 11 (Science, Arts & Commerce).`);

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

  const sciCount = await Student.countDocuments({ className: "11", section: "Science", active: true });
  const artsCount = await Student.countDocuments({ className: "11", section: "Arts", active: true });
  const comCount = await Student.countDocuments({ className: "11", section: "Commerce", active: true });
  const totalClass11 = await Student.countDocuments({ className: "11", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 11 Science: ${sciCount}, Arts: ${artsCount}, Commerce: ${comCount}, Total Class 11: ${totalClass11}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class11-students",
    target: "Class 11 (Science, Arts & Commerce)",
    details: `Imported ${parsedStudents.length} students into Class 11 (Science: ${sciCount}, Arts: ${artsCount}, Commerce: ${comCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 11 Students");
  ws.columns = [
    { header: "Admission No", key: "admissionNo", width: 15 },
    { header: "Roll No", key: "rollNo", width: 12 },
    { header: "Student Name", key: "name", width: 24 },
    { header: "Class", key: "className", width: 10 },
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
  await wb.xlsx.writeFile(path.join(exportDir, "Class_11_Science_Arts_Commerce_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
