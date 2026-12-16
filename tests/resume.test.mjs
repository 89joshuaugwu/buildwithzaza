import test from "node:test";
import assert from "node:assert/strict";
import { publishedResume, resumeFormat } from "../src/lib/resume.ts";

const cloud = "https://res.cloudinary.com/dxokzzpdm";

test("the existing PDF with a double extension keeps its URL and gets a clean download name", () => {
  const url = cloud + "/image/upload/v1787249556/resume.pdf.pdf";
  assert.deepEqual(publishedResume(url), {
    url,
    format: "pdf",
    fileName: "Joshua-Ugwu-Resume.pdf",
  });
});

test("Word uploads use the correct reader and preserve the original file extension", () => {
  for (const format of ["doc", "docx"]) {
    const url = cloud + "/raw/upload/v1/portfolio/My%20CV." + format.toUpperCase();
    assert.deepEqual(publishedResume(url), {
      url,
      format,
      fileName: "Joshua-Ugwu-Resume." + format,
    });
  }
});

test("the reader rejects other storage accounts, remote fetches and unsupported files", () => {
  for (const value of [
    undefined,
    "",
    "/resume.pdf",
    "https://example.org/resume.pdf",
    "https://res.cloudinary.com.example.org/dxokzzpdm/image/upload/file.pdf",
    "https://someone@res.cloudinary.com/dxokzzpdm/image/upload/file.pdf",
    "http://res.cloudinary.com/dxokzzpdm/image/upload/file.pdf",
    "https://res.cloudinary.com/other-account/raw/upload/file.doc",
    cloud + "/image/fetch/https://example.org/file.pdf",
    cloud + "/raw/upload/file.docx.zip",
    cloud + "/image/upload/file.svg?title=resume.pdf",
    cloud + "/video/upload/file.pdf",
  ])
    assert.equal(publishedResume(value), undefined, String(value));
});

test("the upload validator checks the final extension, ignoring case", () => {
  assert.equal(resumeFormat("CV.PDF"), "pdf");
  assert.equal(resumeFormat("Resume.DoCX"), "docx");
  assert.equal(resumeFormat("newsletter.pdf.exe"), undefined);
  assert.equal(resumeFormat("CV.docm"), undefined);
});
