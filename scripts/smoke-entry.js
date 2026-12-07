/**
 * 스모크 테스트 전용 엔트리 — 실제 앱 모듈을 하나의 번들로 묶어
 * jsdom 안에서 평가할 수 있게 globalThis 에 노출한다. (scripts/smoke-test.mjs 에서 사용)
 */
import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "../src/App.jsx";
import { StudyProvider } from "../src/store/StudyContext.jsx";
import * as loader from "../src/content/loader.js";
import * as grading from "../src/engine/grading.js";
import * as srs from "../src/engine/srs.js";
import * as repo from "../src/data/repo.js";
import * as backup from "../src/data/backup.js";
import * as db from "../src/data/db.js";
import * as ink from "../src/lib/ink.js";

globalThis.__smoke = { React, createRoot, HashRouter, App, StudyProvider, loader, grading, srs, repo, backup, db, ink };
