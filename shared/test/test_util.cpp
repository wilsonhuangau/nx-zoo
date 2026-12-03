// Desktop tests for nxzoo_util.cpp: c++ -std=c++17 -I../nxzoo test_util.cpp ../nxzoo/nxzoo_util.cpp && ./a.out
#include <sys/stat.h>
#include <cassert>
#include <cstdio>
#include <cstdlib>
#include <string>
#include "nxzoo.hpp"
using namespace nxzoo;
static int fails = 0;
#define CHECK(c) do { if (!(c)) { printf("FAIL %s:%d %s\n", __FILE__, __LINE__, #c); fails++; } } while (0)
static bool exists(const std::string& p) { struct stat st; return stat(p.c_str(), &st) == 0; }
static void put(const std::string& p, const std::string& s) { FILE* f = fopen(p.c_str(), "w"); fputs(s.c_str(), f); fclose(f); }
int main() {
    CHECK(compareVersions("v0.3.0", "0.2.9") == 1);
    CHECK(compareVersions("0.2", "0.2.0") == 0);
    CHECK(compareVersions("1.0.0-beta", "1.0.0") == -1);
    CHECK(compareVersions("v1.10.0", "v1.9.9") == 1);
    CHECK(compareVersions("0.1.0", "v0.1.1") == -1);
    CHECK(sha256Hex("abc", 3) == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    CHECK(sha256Hex("", 0) == "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    std::string big(1000000, 'a');
    CHECK(sha256Hex(big.data(), big.size()) == "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0");
    std::string r = redact("GET /api?token=abc123&page=2 password=hunter2 {\"Password\":\"x\"} Authorization: Bearer zz\nconnect 192.168.1.23:5666");
    CHECK(r.find("abc123") == std::string::npos && r.find("hunter2") == std::string::npos);
    CHECK(r.find("page=2") != std::string::npos);
    CHECK(r.find("\"Password\":\"***\"") != std::string::npos);
    CHECK(r.find("zz") == std::string::npos);
    CHECK(r.find("192.168.x.x:5666") != std::string::npos);
    // tail
    std::string d = "/tmp/nxzoo_test"; system(("rm -rf " + d + " && mkdir -p " + d).c_str());
    std::string log; for (int i = 0; i < 500; i++) log += "line " + std::to_string(i) + " token=s" + std::to_string(i) + "\n";
    put(d + "/log.txt", log);
    std::string t = tailFile(d + "/log.txt", 3);
    CHECK(t == "line 497 token=***\nline 498 token=***\nline 499 token=***\n");
    // migration
    system(("mkdir -p " + d + "/old/sub " + d + "/new").c_str());
    put(d + "/old/history.json", "old"); put(d + "/old/Old.nro", "nro"); put(d + "/old/sub/a", "a");
    put(d + "/old/keep.json", "old"); put(d + "/new/keep.json", "new");
    CHECK(migrateLegacyDir(d + "/old", d + "/new", "Old.nro"));
    CHECK(exists(d + "/new/history.json") && exists(d + "/new/sub/a"));
    CHECK(!exists(d + "/new/Old.nro") && !exists(d + "/old/Old.nro"));
    FILE* f = fopen((d + "/new/keep.json").c_str(), "r"); char b[8] = {0}; fread(b, 1, 7, f); fclose(f);
    CHECK(std::string(b) == "new");
    CHECK(exists(d + "/old/keep.json"));  // conflict left behind, old dir kept
    CHECK(!migrateLegacyDir(d + "/missing", d + "/new", ""));
    std::string rep = "Crash Report:\nPC: 0000000000001234\nStack Dump:  00 01 02\n    000000001000:  41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50  ABCDEFGHIJKLMNOP\nModules:\n";
    std::string s2 = stripMemoryDumps(rep);
    CHECK(s2.find("ABCDEF") == std::string::npos && s2.find("Stack Dump") == std::string::npos);
    CHECK(s2.find("PC: 0000000000001234") != std::string::npos && s2.find("Modules:") != std::string::npos);
    printf(fails ? "%d FAILED\n" : "all passed\n", fails);
    return fails ? 1 : 0;
}
