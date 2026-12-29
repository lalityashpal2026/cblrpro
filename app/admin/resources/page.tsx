import ResourcesManager from "@/components/admin/ResourcesManager";

// Main website "Resource" page - visible to everyone, no login needed.
export default function AdminResourcesPage() {
  return (
    <ResourcesManager
      audience="public"
      heading="Resource (Main Website)"
      blurb={
        <>
          Documents uploaded here show up on the public <span className="font-medium">/resources</span>{" "}
          page for every visitor, without login. For documents only students should see, use{" "}
          <span className="font-medium">Resources (Students)</span>.
        </>
      }
    />
  );
}
