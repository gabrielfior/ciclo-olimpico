import { NextRequest, NextResponse } from "next/server";
import { sign, verify } from "./crypto";
import { sessionSecret } from "./sb";

export const STUDENT_COOKIE = "obmep_sess";
export const TEACHER_COOKIE = "obmep_teacher";
const MAX_AGE = 60 * 60 * 24 * 120; // 120 days

export interface StudentSession { sid: string; cid: string; name: string; exp: number }
export interface TeacherSession { cid: string; exp: number }

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

export function setStudentCookie(res: NextResponse, s: Omit<StudentSession, "exp">) {
  const token = sign({ ...s, exp: Date.now() + MAX_AGE * 1000 }, sessionSecret());
  res.cookies.set(STUDENT_COOKIE, token, cookieOpts);
}
export function setTeacherCookie(res: NextResponse, s: Omit<TeacherSession, "exp">) {
  const token = sign({ ...s, exp: Date.now() + MAX_AGE * 1000 }, sessionSecret());
  res.cookies.set(TEACHER_COOKIE, token, cookieOpts);
}
export function clearCookie(res: NextResponse, name: string) {
  res.cookies.set(name, "", { ...cookieOpts, maxAge: 0 });
}

export function readStudent(req: NextRequest): StudentSession | null {
  return verify<StudentSession>(req.cookies.get(STUDENT_COOKIE)?.value, sessionSecret());
}
export function readTeacher(req: NextRequest): TeacherSession | null {
  return verify<TeacherSession>(req.cookies.get(TEACHER_COOKIE)?.value, sessionSecret());
}
