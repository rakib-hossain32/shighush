import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export function DataNotice() {
  return (
    <Alert>
      <AlertCircle aria-hidden="true" />
      <AlertTitle className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-heading text-xs font-bold uppercase tracking-wider">
          নাগরিক তথ্য ও মেথডোলজি ডিসক্লেমার
        </span>
        <Badge variant="outline">AGGREGATE DATA VIEW</Badge>
      </AlertTitle>
      <AlertDescription className="text-xs text-muted-foreground">
        এখানে প্রদর্শিত পরিসংখ্যান শুধু মডারেশন শেষে প্রকাশিত প্রতিবেদন থেকে
        হিসাব করা। অপ্রকাশিত বা পর্যালোচনাধীন রিপোর্ট এই সংখ্যায় ধরা হয় না।
        এগুলো কোনো একক ব্যক্তির বিরুদ্ধে আইনি রায় নয়, বরং প্রশাসনিক স্বচ্ছতা
        ও জনসেবার সার্বিক চিত্র তুলে ধরার উন্মুক্ত উদ্যোগ।
      </AlertDescription>
    </Alert>
  );
}
