import { describe, expect, it } from "vitest";
import { normalizeSpokenEmail, normalizeSpokenSecret, parseCommand } from "@/lib/voice-commands";

describe("voice commands in English", () => {
  it.each([
    ["Open login", "open_login"],
    ["Enter username", "enter_email"],
    ["Enter password", "enter_password"],
    ["Login", "login"],
    ["Start exam", "start"],
    ["Read instructions", "read_instructions"],
    ["Next question", "next"],
    ["Previous question", "previous"],
    ["Repeat question", "read"],
    ["Read options", "read_options"],
    ["Change answer", "change_answer"],
    ["Show answered questions", "status"],
    ["How much time is left?", "time"],
    ["Submit exam", "submit"],
    ["Confirm submission", "confirm"],
    ["Logout", "logout"],
    ["Help", "help"],
  ])("%s", (said, type) => {
    expect(parseCommand(said).type).toBe(type);
  });

  it.each(["A", "B", "C", "D"])("Select option %s", (letter) => {
    expect(parseCommand(`Select option ${letter}`)).toEqual({ type: "select", option: letter });
  });

  it("accepts other ways of saying the same command", () => {
    expect(parseCommand("go to the next one").type).toBe("next");
    expect(parseCommand("option c")).toEqual({ type: "select", option: "C" });
    expect(parseCommand("what time is it").type).toBe("time");
    expect(parseCommand("go to question number seven")).toEqual({ type: "goto", number: 7 });
  });
});

describe("voice commands in Hindi", () => {
  it.each([
    ["लॉगिन खोलें", "open_login"],
    ["यूज़रनेम दर्ज करें", "enter_email"],
    ["पासवर्ड दर्ज करें", "enter_password"],
    ["लॉगिन करें", "login"],
    ["परीक्षा शुरू करें", "start"],
    ["निर्देश पढ़ें", "read_instructions"],
    ["अगला प्रश्न", "next"],
    ["पिछला प्रश्न", "previous"],
    ["प्रश्न दोहराएं", "read"],
    ["विकल्प पढ़ें", "read_options"],
    ["उत्तर बदलें", "change_answer"],
    ["उत्तर दिए गए प्रश्न दिखाएं", "status"],
    ["कितना समय बचा है?", "time"],
    ["परीक्षा जमा करें", "submit"],
    ["जमा करने की पुष्टि करें", "confirm"],
    ["पुष्टि करें", "confirm"],
    ["लॉग आउट", "logout"],
    ["मदद", "help"],
    ["नेक्स्ट क्वेश्चन", "next"],
    ["जमा कर दो", "submit"],
  ])("%s", (said, type) => {
    expect(parseCommand(said).type).toBe(type);
  });

  it.each([
    ["विकल्प ए चुनें", "A"],
    ["विकल्प बी चुनें", "B"],
    ["विकल्प सी चुनें", "C"],
    ["विकल्प डी चुनें", "D"],
    ["सेलेक्ट ऑप्शन बी", "B"],
    ["सही चुनें", "true"],
  ])("%s", (said, option) => {
    expect(parseCommand(said)).toEqual({ type: "select", option });
  });

  it("jumps to a numbered question", () => {
    expect(parseCommand("प्रश्न 5 पर जाएं")).toEqual({ type: "goto", number: 5 });
    expect(parseCommand("प्रश्न तीन")).toEqual({ type: "goto", number: 3 });
  });
});

describe("submitting needs an explicit confirmation", () => {
  it.each(["yes", "हाँ", "okay", "submit", "submit exam", "जमा करें", "sure"])("%s does not confirm", (said) => {
    expect(parseCommand(said).type).not.toBe("confirm");
  });

  it("treats a refusal as cancel", () => {
    expect(parseCommand("no").type).toBe("cancel");
    expect(parseCommand("नहीं").type).toBe("cancel");
    expect(parseCommand("do not submit").type).toBe("cancel");
    expect(parseCommand("रद्द करें").type).toBe("cancel");
  });
});

describe("spoken sign-in details", () => {
  it("builds an email address from speech", () => {
    expect(normalizeSpokenEmail("Student at स्वरlekh dot demo.")).toBe("student@स्वरlekh.demo");
    expect(normalizeSpokenEmail("priya underscore k at the rate school dot ac dot in")).toBe("priya_k@school.ac.in");
  });

  it("builds a password from speech", () => {
    expect(normalizeSpokenSecret("capital d rishti at capital s tud two")).toBe("स्वरlekh@Stud2");
  });
});
