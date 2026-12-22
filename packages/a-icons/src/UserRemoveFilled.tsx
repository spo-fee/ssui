import * as React from "react";
import Icon, { IconProps } from "a-base-icon/lib/icon";

function UserRemoveFilled(componentProps: IconProps) {
  const IconNode = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 12.5a5.5 5.5 0 110 11 5.5 5.5 0 010-11zM15.167 19h5.667v-2h-5.667v2z"
        fill="currentColor"
      />
      <path
        d="M11.654 14a7.465 7.465 0 00-1.154 4c0 1.47.423 2.842 1.154 4H2v-3a5 5 0 015-5h4.654zM12 1a5.5 5.5 0 110 11 5.5 5.5 0 010-11z"
        fill="currentColor"
      />
    </svg>
  );

  return <Icon {...componentProps} component={IconNode} />;
}

UserRemoveFilled.displayName = "UserRemoveFilled";
export default UserRemoveFilled;
