import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, User } from "lucide-react";
import { Client } from "../types";
import apiService from "../services/api";

interface ClientAutocompleteProps {
  value: string;
  email: string;
  onChange: (name: string, email: string) => void;
  placeholder?: string;
  className?: string;
}

interface SavedClient {
  id: string;
  name: string;
  email: string;
}

const ClientAutocomplete: React.FC<ClientAutocompleteProps> = ({
  value,
  email,
  onChange,
  placeholder = "Nom du client",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<SavedClient[]>([]);
  const [loading, setLoading] = useState(false);
  const [allClients, setAllClients] = useState<SavedClient[]>([]);
  const [inputValue, setInputValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync input value with prop value
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Load all clients on component mount
  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await apiService.getAllClients();
        if (response.success) {
          setAllClients(response.clients);
        }
      } catch (error) {
        console.error("Failed to load clients:", error);
      }
    };
    loadClients();
  }, []);

  // Filter suggestions based on input value
  useEffect(() => {
    if (inputValue.length === 0) {
      setSuggestions(allClients.slice(0, 5)); // Show first 5 clients when empty
    } else {
      const filtered = allClients.filter(
        (client) =>
          client.name.toLowerCase().includes(inputValue.toLowerCase()) ||
          client.email.toLowerCase().includes(inputValue.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5)); // Limit to 5 suggestions
    }
  }, [inputValue, allClients]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);

    // Check if the new value matches an existing client exactly
    const exactMatch = allClients.find(
      (client) => client.name.toLowerCase() === newValue.toLowerCase()
    );

    if (exactMatch) {
      // If exact match, keep the email
      onChange(newValue, exactMatch.email);
    } else {
      // If typing something new, keep current email or clear if it was auto-filled
      onChange(newValue, email);
    }
    setIsOpen(true);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const handleSuggestionClick = (client: SavedClient) => {
    console.log("Suggestion clicked:", client);
    setInputValue(client.name);
    onChange(client.name, client.email);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
          className={`${className} pr-10`}
          placeholder={placeholder}
        />
        <ChevronDown
          className={`absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {isOpen && suggestions.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto"
        >
          {suggestions.map((client) => (
            <div
              key={client.id}
              onClick={() => handleSuggestionClick(client)}
              className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-150"
            >
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {client.name}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {client.email}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isOpen && suggestions.length === 0 && inputValue.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg"
        >
          <div className="px-4 py-3 text-sm text-gray-500 text-center">
            Aucun client trouvé
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientAutocomplete;
