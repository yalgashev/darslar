#include <iostream>
#include <string>

int main() {
    const int deskNumber = 4;
    std::string bookCode = "";
    int copyCount = 0;
    char shelf = 'A';
    bool available = false;

    std::cin >> bookCode >> copyCount >> shelf >> available;
    std::cout << deskNumber << '\n' << bookCode << '\n';
    std::cout << shelf << ' ' << copyCount << ' ' << available << '\n';
    return 0;
}

