import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "8,8,YASH KUMAR,,6 th,MARS,,9050589690,,,Male,2015-06-04,GEN,,,,2021-05-01,,24,124,Nilgiri,33,11,,BERLA,,MUKESH KUMAR,,,,MANJU,,,,20000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "10,10,JANAVI,,6 th,MARS,aartisagar9621@gmail.com,9919997865,,,Female,2015-01-01,STSC,,,,2021-05-01,,31,144.99,Himalaya,,,,KANHRA,,AMIT KUMAR,,,,ARTI SAGAR,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "11,11,SAEENA,,6 th,MARS,,9671015225,,,Female,2016-04-05,STSC,,,,2021-05-01,,35,137,Nilgiri,33,11,,BERLA,,SANDEEP KUMAR,,,,SANGEETA,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "15,15,ISHIKA,,6 th,MARS,sunil784082@gmail.com,8059476349,,,Female,2014-10-18,STSC,,,,2021-05-01,,26,145,Himalaya,,,,DAGROLI,,SUNIL,,,,POONAM,,,,18400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "17,17,PRATEEK,,6 th,MARS,,8168218175,,,Male,2016-01-28,GEN,,,,2021-05-01,,27,133,Arawali,,,,HUI,,BALRAM,,,,RAJBALA,,,,21600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "21,21,MIKIN,,6 th,MARS,,9813175018,,,Male,2016-01-27,GEN,,,,2021-05-01,,36,142,Himalaya,33,11,,BERLA,,PAWAN,,,,REENA,,,,15200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "24,24,KRISH SHEORAN,,6 th,MARS,satyanderk558@gmail.com,9050865854,,,Male,2014-12-25,GEN,,,,2021-05-01,,30,140,Arawali,35,22,,BERLA,,SATYANDER KUMAR,,,,ANJU,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25,25,YASH,,6 th,MARS,singladarshan545@gmail.com,9813645253,,,Male,2015-06-01,GEN,,,,2021-05-01,,24,124,Shivalik,33,11,,BERLA,,DARSHAN KUMAR,,,,MAMTA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "26,26,SHIVAM,,6 th,MARS,shivamsawan15@gmail.com,8683032011,,,Male,2014-12-26,STSC,,,,2021-05-01,,27,138,Shivalik,34,15,,DAGROLI,,JAIVIR SINGH,,,,RAJWANTI,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "323,323,MAYANK,,6 th,MARS,,7419072918,,,Male,2014-09-21,GEN,,,,2022-05-21,,31,139,Shivalik,63,52,,N.BADESRA,,VINOD KUMAR,,,,RINA,,,,18400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "380,380,LAKSHITA,,6 th,MARS,,8059058229,,,Female,2015-10-28,BC-A,,,,2022-08-02,,27,134,Shivalik,,,,KADMA,,RAJNESH,,,,PUSHPA,,,,18400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "381,381,VIKASH,,6 th,MARS,,8683983287,,,Male,2015-10-03,BC-A,,,,2022-08-02,,25,134,Shivalik,,,,KADMA,,ROSHAN,,,,SUSHMA,,,,20000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "396,396,SHAKET SINGH VIJRANIYA,,6 th,MARS,sunilrudrol@gmail.com,9991886642,,,Male,2016-03-08,GEN,,,,2022-08-20,,24,130,Arawali,69,58,,RUDROL,,SUNIL,,,,KAVITA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "397,397,DAKSH,,6 th,MARS,,9500940054,,,Male,2015-11-22,GEN,,,,2022-08-20,,34,138,Shivalik,49,36,,KADMA,,AJIT SINGH,,,,MUKESH,,,,18400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "433,433,TANUJ KADYAN,,6 th,MARS,,8059656195,,,Male,2015-09-23,GEN,,,,2023-04-01,,30,138,Shivalik,34,15,,DAGROLI,,SUKHVEER SINGH,,,,NEETU KUMARI,,,,18400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "435,435,PRIYANSHI,,6 th,MARS,sushilasheoran@gmail.com,9682123428,,,Female,2016-01-03,GEN,,,,2023-04-11,,31,141,Shivalik,16,8,,BADRAI,,PRADEEP,,,,PRIYANKA,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "440,440,SUNNY SANGWAN,,6 th,MARS,,9050215813,,,Male,2015-10-23,GEN,,,,2023-05-08,,32,138,Himalaya,15,7,,BERLA,,NARESH KUMAR,,,,SUNITA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "508,508,BHUPESH POOJARI,,6 th,MARS,,8059521197,,,Male,2013-11-07,OBC,,,,2023-07-31,,34,140,Himalaya,34,15,,DAGROLI,,JITENDER,,,,MEENA KUMARI,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "542,542,MAHAK,,6 th,MARS,,7056363896,,,Female,2015-09-06,GEN,,,,2023-09-20,,24,130,Himalaya,53,41,,KISKANDHA,,KULDEEP,,,,BABINA,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "738,738,YOGITA,,6 th,MARS,,9050798115,,,Female,2013-12-03,GEN,,,,2025-05-08,,42,151,Shivalik,68,57,,RAMBASS,,RAJKUMAR,,,,NEELAM DEVI,,,,15500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "764,764,RITIKA,,6 th,MARS,,9991655709,,,Female,2014-09-12,GEN,,,,2025-05-29,,43,150,Nilgiri,16,8,,BADRAI,,SUNIL KUMAR,,,,MONU KUMAR,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "779,779,PRAGYA,,6 th,MARS,krishanshadev@gmail.com,8708477539,,,Female,2016-04-21,BC-A,,,,2025-07-19,,28,134,Nilgiri,33,11,,BERLA,,KRISHAN KUMAR,,,,VARSHA VERMA,,,,16800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "788,788,RIHAN,,6 th,MARS,salmajatu482@gmail.com,9813682809,,,Male,2016-01-06,STSC,,,,2025-07-30,,25,138,Arawali,49,36,,KADMA,,AMEEN,,,,SALMA,,,,13100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "844,844,MOHIT,,6 th,MARS,surendersheoran0393@gmail.com,9812270393,,,Male,2015-07-19,GEN,,,,2026-04-18,,27,138,Himalaya,14,6,,BHANDWA,,SURENDER SINGH,,,,SONIKA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "874,874,ISHANT KUMAR,,6 th,MARS,,7382481759,,,Male,2015-10-01,GEN,,,,2026-06-01,,39,153,Himalaya,,,,BERLA,,KRISHAN KUMAR,,,,PINKESH,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25501,25501,LAKKI,,6 th,MARS,,9050457102,,,Female,2016-03-13,GEN,,,,,,25,140,Arawali,54,42,,KUBJA NAGAR,,PARDEEP KUMAR,,,,MONIKA,,,,13600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25602,25602,KAVYA,,6 th,MARS,,9813705430,,,Female,2014-07-25,GEN,,,,,,40,150,Shivalik,,,,JEWALI,,PARVEEN KUMAR,,,,NEELAM,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
      className: "6",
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

  console.log(`Validated ${parsedStudents.length} students for Class 6 Mars.`);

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

  const marsCount = await Student.countDocuments({ className: "6", section: "Mars", active: true });
  const totalClass6 = await Student.countDocuments({ className: "6", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 6 Mars active: ${marsCount}, Total Class 6 active: ${totalClass6}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class6-students",
    target: "Class 6 (Mars)",
    details: `Imported ${parsedStudents.length} students into Class 6 Mars (inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 6 Mars Students");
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
  await wb.xlsx.writeFile(path.join(exportDir, "Class_6_Mars_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
