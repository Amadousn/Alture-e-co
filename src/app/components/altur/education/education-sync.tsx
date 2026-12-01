"use client";

import { useEffect } from "react";
import { startEducationSync } from "@/utils/education-sync";

// Mounted once for every /education page: saves a signed-in student's learning to their account.
const EducationSync = () => {
    useEffect(() => { void startEducationSync(); }, []);
    return null;
};

export default EducationSync;
