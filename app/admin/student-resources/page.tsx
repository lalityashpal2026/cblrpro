import ResourcesManager from "@/components/admin/ResourcesManager";

// Student Dashboard "Resources" - visible only to logged-in students.
export default function AdminStudentResourcesPage() {
  return (
    <ResourcesManager
      audience="students"
      heading="Resources (Student Dashboard)"
      blurb={
        <>
          Documents uploaded here show up only inside the student{" "}
          <span className="font-medium">Dashboard &gt; Resources</span>, for logged-in students. They
          do not appear on the public website. For public documents, use{" "}
          <span className="font-medium">Resource (Website)</span>.
        </>
      }
    />
  );
}
