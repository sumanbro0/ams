import React from "react";
import { Spinner } from "./ui/spinner";

const PageLoader = () => {
  return (
    <div className="flex items-center justify-center h-screen">
      <Spinner />
    </div>
  );
};

export default PageLoader;
