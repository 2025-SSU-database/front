'use client'

import { Button } from "@/components/ui/button"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

const AppearancePage = () => {
  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Appearance</h1>
        <p className="text-muted-foreground">Customize the appearance of the application</p>
      </div>

      <div className="space-y-6">
        {/* Theme */}
        <Card>
          <CardHeader>
            <CardTitle>Theme</CardTitle>
            <CardDescription>Select your preferred theme</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup defaultValue="light" className="space-y-3">
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="light" id="light" />
                <Label htmlFor="light" className="flex-1 cursor-pointer">
                  <div className="font-medium">Light</div>
                  <div className="text-sm text-muted-foreground">Use light theme</div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="dark" id="dark" />
                <Label htmlFor="dark" className="flex-1 cursor-pointer">
                  <div className="font-medium">Dark</div>
                  <div className="text-sm text-muted-foreground">Use dark theme</div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="system" id="system" />
                <Label htmlFor="system" className="flex-1 cursor-pointer">
                  <div className="font-medium">System</div>
                  <div className="text-sm text-muted-foreground">Use system theme preference</div>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Font Size */}
        <Card>
          <CardHeader>
            <CardTitle>Font Size</CardTitle>
            <CardDescription>Adjust the base font size</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="font-size">Base Font Size</Label>
            <Select defaultValue="medium">
              <SelectTrigger id="font-size">
                <SelectValue placeholder="Select font size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium (Default)</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Density */}
        <Card>
          <CardHeader>
            <CardTitle>Density</CardTitle>
            <CardDescription>Adjust the spacing density</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup defaultValue="comfortable" className="space-y-3">
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="compact" id="compact" />
                <Label htmlFor="compact" className="flex-1 cursor-pointer">
                  <div className="font-medium">Compact</div>
                  <div className="text-sm text-muted-foreground">Fit more content on screen</div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="comfortable" id="comfortable" />
                <Label htmlFor="comfortable" className="flex-1 cursor-pointer">
                  <div className="font-medium">Comfortable</div>
                  <div className="text-sm text-muted-foreground">Balanced spacing</div>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline">Cancel</Button>
          <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  )
}

export default AppearancePage

