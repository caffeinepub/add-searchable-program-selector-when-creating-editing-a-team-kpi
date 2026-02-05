import { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { DropdownOption } from '../backend';

interface ProgramSearchSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: DropdownOption[];
  disabled?: boolean;
  placeholder?: string;
}

export default function ProgramSearchSelect({
  value,
  onValueChange,
  options,
  disabled = false,
  placeholder = 'Pilih Program',
}: ProgramSearchSelectProps) {
  const [open, setOpen] = useState(false);

  // Find the selected option's display label
  const selectedOption = options.find((opt) => opt.id.toString() === value);
  const displayValue = value === '0' ? 'Tidak ada' : selectedOption?.displayLabel || placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {displayValue}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Cari program..." />
          <CommandList>
            <CommandEmpty>Tidak ada program yang cocok.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="tidak-ada"
                onSelect={() => {
                  onValueChange('0');
                  setOpen(false);
                }}
              >
                <Check
                  className={cn(
                    'mr-2 h-4 w-4',
                    value === '0' ? 'opacity-100' : 'opacity-0'
                  )}
                />
                Tidak ada
              </CommandItem>
              {options.map((option) => (
                <CommandItem
                  key={option.id.toString()}
                  value={option.displayLabel}
                  onSelect={() => {
                    onValueChange(option.id.toString());
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === option.id.toString() ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {option.displayLabel}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
