#include <iostream>
#include <string>

int main() {
    std::string text, pattern, replacement;
    std::getline(std::cin, text);
    std::getline(std::cin, pattern);
    std::getline(std::cin, replacement);
    if (pattern.empty()) return 1;

    std::string result;
    std::size_t cursor = 0;
    int count = 0;
    while (true) {
        std::size_t pos = text.find(pattern, cursor);
        if (pos == std::string::npos) break;
        result.append(text, cursor, pos - cursor);
        result += replacement;
        cursor = pos + pattern.size();
        ++count;
    }
    result.append(text, cursor, std::string::npos);
    std::cout << count << '\n' << result << '\n';
}
