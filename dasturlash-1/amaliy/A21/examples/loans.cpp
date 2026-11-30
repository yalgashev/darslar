#include <algorithm>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

struct Total {
    std::string code;
    long long loans;
};

void addLoans(std::vector<Total>& totals, const std::string& code, int qty) {
    for (Total& row : totals) {
        if (row.code == code) {
            row.loans += qty;
            return;
        }
    }
    totals.push_back({code, qty});
}

bool readTotals(std::istream& input, std::vector<Total>& totals) {
    int n;
    if (!(input >> n) || n < 0 || n > 100) return false;
    for (int i = 0; i < n; ++i) {
        std::string code;
        int qty;
        if (!(input >> code >> qty) || qty < 0 || qty > 1000) return false;
        if (code.size() != 1 || code[0] < 'A' || code[0] > 'Z') return false;
        addLoans(totals, code, qty);
    }
    input >> std::ws;
    return input.eof() && !input.bad();
}

bool rankedBefore(const Total& a, const Total& b) {
    if (a.loans != b.loans) return a.loans > b.loans;
    return a.code < b.code;
}

int main() {
    std::ifstream input("loans.txt");
    std::vector<Total> totals;
    if (!readTotals(input, totals)) {
        std::cerr << "INPUT_ERROR\n";
        return 1;
    }
    std::sort(totals.begin(), totals.end(), rankedBefore);
    std::ofstream output("ranking.txt");
    output << totals.size() << '\n';
    for (const Total& row : totals) {
        output << row.code << ' ' << row.loans << '\n';
    }
    output.close();
    if (!output) {
        std::cerr << "OUTPUT_ERROR\n";
        return 2;
    }
}
