import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "206,206,DEEPIKA,,12th,SCIENCE,,9812654872,,,Female,2008-09-13,BC- B,,,,2015-09-18,,55,158,Himalaya,10,20,,NIHALGARH,,HAWA SINGH,,,,ANITA DEVI,,,,26500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "208,208,SWATI,,12th,SCIENCE,pardeepkadayan2137@gmail.com,8930528400,,,Female,2008-10-30,GEN,,,,2015-08-31,,59,162,Arawali,,,,DAGROLI,,PARDEEP KUMAR,,,,SUMAN,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "210,210,NEETU,,12th,COMMERCE,,9813032820,,,Female,2008-07-24,GEN,,,,2015-08-31,,47,157,Himalaya,33,11,,BERLA,,RANVIR SINGH,,,,SUSHILA DEVI,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "211,211,BHARTI,,12th,COMMERCE,,9992346946,,,Female,2009-02-20,GEN,,,,2015-08-31,,61,164,Nilgiri,33,11,,BERLA,,JASWANT SINGH,,,,RAJBALA,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "221,221,DEEPIKA,,12th,SCIENCE,mk4573136@gmail.com,7027553652,,,Female,2008-08-29,GEN,,,,2021-12-21,,46,166,Arawali,35,22,,BERLA,,NARESH KUMAR,,,,MUKESH,,,,36500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "224,224,SOMIYA,,12th,SCIENCE,balramsheoran176@gmail.com,8168218175,,,Female,2009-12-05,GEN,,,,2016-05-18,,47,155,,,,,HUEE,,BALRAM,,,,RAJBALA,,,,30000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "228,228,SAHIL KUMAR,,12th,COMMERCE,pardeepsheoran123456@gmail.com,8053706144,,,Male,2008-11-09,GEN,,,,2014-05-26,,68,167,Nilgiri,38,25,,GOPALWAS,,PRADEEP,,,,MEENA DEVI,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "230,230,SHAGUN,,12th,SCIENCE,sunilkumar8065355@gmail.com,9812331071,,,Female,2009-05-18,GEN,,,,0015-08-31,,48,159,Himalaya,40,27,,HANSAWAS KALAN,,SUNIL KUMAR,,,,MANJEET DEVI,,,,24500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "231,231,JIYA,,12th,COMMERCE,bhupsingh0584@gmail.com,9050026427,,,Female,2009-10-10,GEN,,,,2018-08-21,,44,150,Shivalik,84,76,,BERLA,,BHUP SINGH,,,,MANJEET KUMARI,,,,15000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "232,232,KOMAL,,12th,SCIENCE,,9991125327,,,Female,2010-04-06,GEN,,,,2017-07-12,,49,151,Arawali,,,,PIC HOPA KHURD,,DALBIR SINGH,,,,MANJU KUMARI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "234,234,NEHA,,12th,SCIENCE,,7988303712,,,Female,2009-08-27,GEN,,,,2020-05-27,,51,150,Nilgiri,84,76,,BERLA,,RAMNIWAS,,,,RAJWANTI,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "237,237,ROHIT KUMAR,,12th,COMMERCE,,9991036603,,,Male,2009-09-05,GEN,,,,2019-05-26,,54,171,Arawali,21,17,,DHANASRI,,SANDEEP,,,,RAJNESH DEVI,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "391,391,PARVESH SHEORAN,,12th,COMMERCE,,9813549727,,,Male,2009-10-16,GEN,,,,2022-08-05,,59,165,Shivalik,17,9,,BERLA,,KULVIR,,,,KAVITA,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "631,631,DEEPA KUMARI,,12th,SCIENCE,,9813602649,,,Female,2008-08-21,GEN,,,,2024-05-27,,54,160,Shivalik,,,,BERLA,,RAKESH,,,,JAGWANTI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "773,773,ROHIT,,12th,SCIENCE,,9991125327,,,Male,2010-05-25,GEN,,,,2025-06-02,,54,176,Shivalik,,,,SIRSALI,,SANDEEP KUMAR,,,,RITU,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "776,776,ALTAF,,12th,COMMERCE,altaf.404x@gmail.com,8199853825,,,Male,2009-11-22,BC-A,,Muslim,,2025-07-09,,80,175,Nilgiri,15,7,,BADHRA,,ABRAHIM,,,,MAMTA,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261201,261201,KIRTI,,12th,SCIENCE,,7015456517,,,Female,2009-04-24,GEN,,,,,,75,164,Himalaya,,,,DAGROLI,,PARDEEP KUMAR,,,,ASHA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261202,261202,NISHU,,12th,ARTS,,9991612350,,,Female,2008-07-26,GEN,,,,,,42,160,Nilgiri,,,,RUDROL,,BRAHM PARKASH,,,,MUNESH URF MUKESHKUMARI,,,,32000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261203,261203,SHARIKA,,12th,ARTS,,9813605288,,,Female,2009-08-01,GEN,,,,,,49,161,Shivalik,58,46,,M.HARIYA,,MANJEET SINGH,,,,MUNESH DEVI,,,,23000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261204,261204,SWATI,,12th,ARTS,,9992480109,,,Female,2009-02-20,GEN,,,,,,50,163,Himalaya,,,,BERLA,,DINESH KUMAR,,,,MANISHA RANI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261205,261205,DIPANSHU,,12th,ARTS,,8683042795,,,Male,2009-10-24,GEN,,,,,,60,173,Shivalik,72,61,,SHISHWALA,,MAAN SINGH,,,,SONAM,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261206,261206,BITTU,,12th,SCIENCE,sheorank56@gmail.com,9812795105,,,Male,2008-08-28,GEN,,,,,,61,184,Shivalik,84,76,,GOPALWAS,,MANOJ KUMAR,,,,SUMAN,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261207,261207,BHAVISHY,,12th,SCIENCE,,8053171408,,,Male,2009-09-02,GEN,,,,,,55,175,Shivalik,,,,BERLA,,VIJENDER SINGH,,,,MANJU,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261208,261208,SWEETI KUMARI,,12th,ARTS,,9812738129,,,Female,2010-04-09,GEN,,,,,,48,153,Shivalik,58,46,,M.HARIYA,,KULDEEP,,,,NEELAM,,,,23000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261209,261209,PUSHPA,,12th,SCIENCE,,9812418577,,,Female,2008-11-23,GEN,,,,,,54,160,Shivalik,,,,CHANDWAS,,KULDEEP,,,,SUMAN,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261210,261210,GAURAV,,12th,ARTS,,8816804750,,,Male,2009-02-25,GEN,,,,,,73,172,Shivalik,82,72,,BERLA,,RAKESH,,,,URMILA,,,,23000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261211,261211,MOHIT,,12th,SCIENCE,vijaraniyaji@gmail.com,9813835905,,,Male,2010-06-04,GEN,,,,,,57,175,Arawali,69,58,,RUDROL,,JAI BHAGWAN,,,,SUSHILA DEVI,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261212,261212,HARMAN,,12th,SCIENCE,rupeshsharma@gmail.com,9728389341,,,Male,2011-10-15,GEN,,,,,,62,179,Himalaya,,,,HUI,,RUPESH,,,,PINKI,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261213,261213,HIMANI,,12th,ARTS,,9728389341,,,Female,2010-10-04,GEN,,,,,,54,163,Nilgiri,,,,HUI,,RUPESH KUMAR,,,,PINKI,,,,34250,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261214,261214,TANU,,12th,SCIENCE,,8053843200,,,Female,2009-05-08,GEN,,,,,,46,153,Nilgiri,56,44,,MAI KALAN,,BIJENDER SINGH,,,,MEENA DEVI,,,,22200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261215,261215,HITESH,,12th,ARTS,,9812775134,,,Male,2008-10-19,GEN,,,,,,47,172,Himalaya,34,15,,DAGROLI,,SANDEEP KUMAR,,,,MUKESH RANI,,,,23000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261216,261216,KOMAL,,12th,SCIENCE,manvir112.ms@gmail.com,9991483605,,,Female,2008-12-15,GEN,,,,,,49,151,Nilgiri,82,72,,KANHRA,,MANVIR SINGH,,,,SUMAN,,,,23000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261217,261217,HEMANT,,12th,SCIENCE,manvir112.mr@gmail.com,9991483605,,,Male,2008-11-15,GEN,,,,,,48,165,Nilgiri,82,72,,KANHRA,,MANVIR SINGH,,,,SUMAN,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261218,261218,PARVESH,,12th,SCIENCE,,9991483605,,,Male,2008-09-14,GEN,,,,,,,,Himalaya,,,,DAGROLI,,SANDEEP KUMAR,,,,ANITA DEVI,,,,34250,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261219,261219,RISHIT,,12th,SCIENCE,shivamsingal0@gmail.com,7015295781,,,Male,2009-11-16,GEN,,,,,,45,161,Himalaya,33,11,,BERLA,,DEEPAK,,,,KAVITA,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261220,261220,RAMBHAGAT,,12th,SCIENCE,monusheoran@gmail.com,8708320676,,,Male,2008-11-18,GEN,,,,,,61,176,Nilgiri,84,76,,BERLA,,VIRENDER,,,,RINKU,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261221,261221,HIMANSHU,,12th,SCIENCE,anupsheoran4008@gmail.com,9991504008,,,Male,2007-11-02,GEN,,,,,,57,177,Arawali,33,11,,BERLA,,ANUP,,,,RINKU,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261222,261222,ROHIT,,12th,SCIENCE,rk5514410@gmail.com,9991162035,,,Male,2007-12-05,GEN,,,,,,54,176,Nilgiri,,,,BERLA,,SANDEEP,,,,KAVITA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261223,261223,KHUSHI,,12th,ARTS,,7015638834,,,Female,2009-11-14,GEN,,,,,,,,Himalaya,,,,KARI MOD,,DHARMENDER,,,,SUSHIL,,,,25000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "787,,HARSH CHAHAR,,12th,SCIENCE,,,,,Male,2009-09-16,,,,,0025-07-22,,,,,,,,DELHI,,SUKHBIR SINGH,,,,ASHA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
    if (/^00\d{2}-/.test(admissionDate)) {
      admissionDate = "20" + admissionDate.slice(2);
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
      className: "12",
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

  console.log(`Validated ${parsedStudents.length} students for Class 12 (Science, Arts & Commerce).`);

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

  const sciCount = await Student.countDocuments({ className: "12", section: "Science", active: true });
  const artsCount = await Student.countDocuments({ className: "12", section: "Arts", active: true });
  const comCount = await Student.countDocuments({ className: "12", section: "Commerce", active: true });
  const totalClass12 = await Student.countDocuments({ className: "12", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 12 Science: ${sciCount}, Arts: ${artsCount}, Commerce: ${comCount}, Total Class 12: ${totalClass12}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class12-students",
    target: "Class 12 (Science, Arts & Commerce)",
    details: `Imported ${parsedStudents.length} students into Class 12 (Science: ${sciCount}, Arts: ${artsCount}, Commerce: ${comCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 12 Students");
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
  await wb.xlsx.writeFile(path.join(exportDir, "Class_12_Science_Arts_Commerce_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
