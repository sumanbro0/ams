import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

export function PermissionAlert() {
  return (
    <Alert variant="warning">
      <AlertTriangle className="size-6" />
      <AlertTitle>Limited Access</AlertTitle>
      <AlertDescription>
        <p>
          You don't have permission to view financial reports. Please contact
          your administrator for access.
        </p>
        <p className="mt-2">
          <strong>Note:</strong> If you have just joined, please contact your
          administrator to setup your permissions, and make sure to login again.
        </p>
      </AlertDescription>
    </Alert>
  );
}
