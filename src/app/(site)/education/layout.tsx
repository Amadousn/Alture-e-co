import EducationSync from "@/app/components/altur/education/education-sync";

const EducationLayout = ({ children }: { children: React.ReactNode }) => (
    <>
        <EducationSync />
        {children}
    </>
);

export default EducationLayout;
