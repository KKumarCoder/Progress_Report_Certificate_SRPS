import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "830,830,Satvik,,Balvatika_2,MARS,amitsangwan42018@gmail.com,8307300502,,,Male,2021-12-10,GEN,,,,2026-01-04,,16.01,105,Nilgiri,,,,KUBJA NAGAR,,Arvind,,,,Priyanka,,,,5000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "887,887,Manvi Kadyan,,Balvatika_2,VENUS,neetukadyan246@gmail.com,8059656195,,,Female,2021-10-14,GEN,,,,2026-01-04,,16,107,Himalaya,34,15,,Dagroli,,Sukhveer Singh,,,,Neetu Kumari,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "888,888,Payal,,Balvatika_2,VENUS,,9050737386,,,Female,2022-02-13,GEN,,,,2026-01-04,,14,102,Shivalik,,,,Kubja Nagar,,Sunil,,,,Mamta Rani,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "889,889,Sakshi Dhindwal,,Balvatika_2,VENUS,ransinghbadrai16@gmail.com,9813979766,,,Female,2022-01-07,GEN,,,,2026-01-04,,18,102,Arawali,,,,Badrai,,Pawan,,,,Manisha,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "890,890,Tanish,,Balvatika_2,VENUS,tanishkumar78631@gmail.com,9671419090,,,Male,2021-10-04,GEN,,,,2026-01-04,,14,100,Shivalik,,,,Aun,,Pardeep,,,,Renu Kumari,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "891,891,Trisha Kumari,,Balvatika_2,VENUS,bhartikhanna1608@mail.com,8685078046,,,Female,2022-01-09,STSC,,,,2026-01-04,,16,108,Nilgiri,,,,Berla,,Parmod Kumar,,,,Bharti,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "892,892,Manasvi,,Balvatika_2,VENUS,,8930793719,,,Female,2022-04-13,GEN,,,,2026-01-04,,17,100,Himalaya,82,72,,Kanhra,,Vikash,,,,Mrs. Sonia,,,,4500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "893,893,Khushi,,Balvatika_2,VENUS,geetapoonia1996@gmail,7988162291,,,Female,2021-04-06,GEN,,,,2026-01-04,,12,95,Arawali,45,32,,Jewali,,Amarjeet,,,,Geeta,,,,9400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "894,894,Daksh,,Balvatika_2,VENUS,,9050475767,,,Male,2021-08-10,STSC,,,,2026-01-04,,17,108,Shivalik,34,15,,Dagroli,,Banti,,,,Pushpa,,,,550,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "895,895,Prince,,Balvatika_2,VENUS,,9991835162,,,Male,2022-03-17,GEN,,,,2026-01-04,,14,100,Shivalik,82,72,,Kanhra,,Narender,,,,Neelam,,,,6650,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "896,896,Bhavya,,Balvatika_2,VENUS,shikha19933@gmail.com,9001926154,,,Female,2022-04-22,GEN,,,,2026-01-04,,14,103,Himalaya,82,72,,Kanhra,,Jagjeet,,,,Shikha,,,,1100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "897,897,Keshav,,Balvatika_2,VENUS,sashikant1712002@gmail.com,9817603103,,,Male,2022-03-12,BC-A,,,,2026-01-04,,18,107,Arawali,49,36,,Kadma,,Shashikant,,,,Kusum,,,,7200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "898,898,PORASH,,Balvatika_2,VENUS,,9812490116,,,Male,2020-09-19,BC-A,,,,2026-01-04,,17,110,Nilgiri,82,72,,Berla,,Vijender,,,,Minakshi,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "899,899,Tanmay,,Balvatika_2,VENUS,archanaduhan98@gmai.com,8814823350,,,Male,2021-09-11,GEN,,,,2026-01-04,,16,107,Shivalik,,,,Kubja Nagar,,Yogesh,,,,Archana,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "900,900,Vansh,,Balvatika_2,VENUS,vinodkadyano9@gmail.com,9797664838,,,Male,2021-08-27,GEN,,,,2026-01-04,,17,108,Nilgiri,34,15,,Dagroli,,Vinod Kumar,,,,Pratibha,,,,5800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2630,2630,Mahi,,Balvatika_2,VENUS,amitkadyan011@gmail.com,9050856991,,,Female,2022-06-06,GEN,,,,2026-01-04,,13,90.99,Himalaya,34,15,,Dagroli,,Amit,,,,Mamta,,,,6100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2631,2631,olivia,,Balvatika_2,VENUS,kaliramanprd@gmail.com,9053310831,,,Female,2022-03-24,GEN,,,,2026-01-04,,17,105,Nilgiri,34,15,,Dagroli,,Pardeep,,,,Pooja,,,,4900,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2632,2632,Divya,,Balvatika_2,VENUS,,9996970773,,,Female,2021-11-19,STSC,,,,2026-01-04,,17,105,Himalaya,,,,Rudrol,,Vikram,,,,Annu Kumari,,,,6650,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2633,2633,Rudraksh,,Balvatika_2,VENUS,Sachinsheoran0002@gmail.com,9896709878,,,Male,2021-12-01,GEN,,,,2026-01-04,,16,107,Arawali,,,,Hanswas Khurd,,Sachin,,,,Monika,,,,4500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2634,2634,Bhavika,,Balvatika_2,VENUS,pardeep159753@gmail.com,9050329937,,,Female,2022-03-25,OBC,,,,2026-01-04,,17,105,Nilgiri,34,15,,Dagroli,,Manish,,,,Neelam,,,,100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2635,25013,Aarav,,Balvatika_2,VENUS,amitsawan210@gmail.com,8708782708,,,Male,2021-01-02,STSC,,,,2026-01-04,,17,105,Nilgiri,,,,Dagroli,,Amit,,,,Seema,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "832,25015,Diksha,,Balvatika_2,VENUS,dineshkadyan260@gmail.com,9468288000,,,Female,2022-06-22,GEN,,,,2026-01-04,,14,98,Shivalik,34,15,,Dagroli,,Dinesh Kumar,,,,Ritu,,,,6650,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "2629,25027,Jiyaan,,Balvatika_2,VENUS,dy633536@gmail,9050633536,,,Male,2021-12-07,BC- B,,,,2026-01-04,,18,108,Himalaya,10,20,,Nihalgarh,,Deepak,,,,Priti,,,,9400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "831,26001L,Aarush,,Balvatika_2,VENUS,ishwarji037@gmail.com,9812174428,,,Male,2021-05-10,GEN,,,,2026-01-04,,16,101.98,Arawali,,,,Kishkandha,,Devender Kumar,,,,Kavita Devi,,,,8300,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
      className: "Balvatika-2",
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

  console.log(`Validated ${parsedStudents.length} students for Balvatika-2 (Mars & Venus).`);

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

  const marsCount = await Student.countDocuments({ className: "Balvatika-2", section: "Mars", active: true });
  const venusCount = await Student.countDocuments({ className: "Balvatika-2", section: "Venus", active: true });
  const totalBv2 = await Student.countDocuments({ className: "Balvatika-2", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Balvatika-2 Mars: ${marsCount}, Venus: ${venusCount}, Total Balvatika-2: ${totalBv2}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-balvatika2-students",
    target: "Balvatika-2 (Mars & Venus)",
    details: `Imported ${parsedStudents.length} students into Balvatika-2 (Mars: ${marsCount}, Venus: ${venusCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Balvatika-2 Students");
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
  await wb.xlsx.writeFile(path.join(exportDir, "Balvatika_2_Mars_Venus_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
