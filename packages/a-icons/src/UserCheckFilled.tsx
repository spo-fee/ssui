import * as React from "react";
import Icon, { IconProps } from "a-base-icon/lib/icon";

function UserCheckFilled(componentProps: IconProps) {
  const IconNode = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M3.5 7a5 5 0 1110 0 5 5 0 01-10 0zM0 19a5 5 0 015-5h7a5 5 0 015 5v2H0v-2zM23.414 8.768l-4.707 4.707a1 1 0 01-1.414 0l-2.707-2.707L16 9.354l2 2 4-4 1.414 1.414z"
        fill="currentColor"
      />
    </svg>
  );

  return <Icon {...componentProps} component={IconNode} />;
}

UserCheckFilled.displayName = "UserCheckFilled";
export default UserCheckFilled;
